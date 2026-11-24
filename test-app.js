import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\moira\\.gemini\\antigravity\\brain\\c42e4fbc-c431-4802-8839-1b086f8191f3';

async function runTests() {
  const results = [];
  const log = (step, passed, details = '') => {
    results.push({ step, passed, details });
    console.log(`[${passed ? 'PASS' : 'FAIL'}] ${step}${details ? ' - ' + details : ''}`);
  };

  console.log('Launching Chrome with puppeteer-core...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    userDataDir: path.resolve('./.puppeteer-data'),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,900'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });

    console.log('Navigating to http://localhost:5173/ ...');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
    // Reset localStorage for a clean test run
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle0' });

    // 1. Initial State Check
    const title = await page.$eval('h1', (el) => el.textContent.trim());
    log('Initial UI Load', title === 'Todo Flow', `Title: "${title}"`);

    // Check overdue task highlighting
    const hasOverdueBadge = await page.evaluate(() => {
      const text = document.body.innerText;
      return text.includes('Overdue') && text.includes('Submit quarter financial report');
    });
    log('Overdue Task Highlighting', hasOverdueBadge, 'Red overdue badge detected on yesterday task');

    // Screenshot initial state (light mode)
    const initialScreenshotPath = path.join(ARTIFACT_DIR, '01-initial-light.png');
    await page.screenshot({ path: initialScreenshotPath });
    log('Capture Initial Light Mode Screenshot', true, initialScreenshotPath);

    // 2. Add Task
    console.log('Testing Add Task...');
    await page.type('input[placeholder*="What needs to be done"]', 'Ship v1.0 release notes and docs');
    
    // Select 'High' priority
    const priorityButtons = await page.$$('form button[type="button"]');
    for (const btn of priorityButtons) {
      const text = await page.evaluate((el) => el.textContent.trim(), btn);
      if (text === 'High') {
        await btn.click();
        break;
      }
    }

    // Set due date to tomorrow
    const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    await page.type('input[type="date"]', tomorrowStr);

    // Submit form
    await page.click('form button[type="submit"]');
    await new Promise((r) => setTimeout(r, 200));

    const taskAdded = await page.evaluate(() => {
      return document.body.innerText.includes('Ship v1.0 release notes and docs');
    });
    log('Add Task (with High priority and due date)', taskAdded);

    // 3. Inline Edit via Double Click
    console.log('Testing Inline Edit (Double Click)...');
    const dblClickSuccess = await page.evaluate(() => {
      const spans = Array.from(document.querySelectorAll('span'));
      const target = spans.find(el => el.textContent.includes('Ship v1.0 release notes and docs'));
      if (target) {
        target.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true }));
        return true;
      }
      return false;
    });

    if (dblClickSuccess) {
      await new Promise((r) => setTimeout(r, 200));

      // Input should now appear for editing
      const editInput = await page.$('li input[type="text"]');
      if (editInput) {
        // Select all text and replace
        await page.keyboard.down('Control');
        await page.keyboard.press('A');
        await page.keyboard.up('Control');
        await page.keyboard.press('Backspace');
        await editInput.type('Ship v1.0 release notes and user guide');
        await page.keyboard.press('Enter');
        await new Promise((r) => setTimeout(r, 200));

        const updated = await page.evaluate(() => {
          return document.body.innerText.includes('Ship v1.0 release notes and user guide');
        });
        log('Inline Edit via Double-Click', updated, 'Updated title saved on Enter');
      } else {
        log('Inline Edit via Double-Click', false, 'Edit input did not appear after double click');
      }
    } else {
      log('Inline Edit via Double-Click', false, 'Task element not found for double click');
    }

    // 4. Complete a Task
    console.log('Testing Complete Task...');
    const initialCompleted = await page.evaluate(() => {
      const completedTab = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Completed'));
      return completedTab ? completedTab.textContent : '';
    });

    // Toggle complete for "Design system review with product team"
    const toggleSuccess = await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('li'));
      for (const item of items) {
        if (item.innerText.includes('Design system review')) {
          const checkbox = item.querySelector('button[aria-label]');
          if (checkbox) {
            checkbox.click();
            return true;
          }
        }
      }
      return false;
    });

    await new Promise((r) => setTimeout(r, 200));
    const newCompleted = await page.evaluate(() => {
      const completedTab = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Completed'));
      return completedTab ? completedTab.textContent : '';
    });

    log('Toggle Complete Task', toggleSuccess && initialCompleted !== newCompleted, `Completed count before: ${initialCompleted}, after: ${newCompleted}`);

    // 5. Delete a Task
    console.log('Testing Delete Task...');
    const deleteSuccess = await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('li'));
      for (const item of items) {
        if (item.innerText.includes('Setup development workspace')) {
          const deleteBtn = item.querySelector('button[title="Delete task"]');
          if (deleteBtn) {
            deleteBtn.click();
            return true;
          }
        }
      }
      return false;
    });

    await new Promise((r) => setTimeout(r, 200));
    const taskDeleted = await page.evaluate(() => {
      return !document.body.innerText.includes('Setup development workspace');
    });
    log('Delete Task', deleteSuccess && taskDeleted, 'Deleted item removed from DOM');

    // 6. Test Filtering (All / Active / Completed)
    console.log('Testing Filter Tabs...');
    // Click Active
    await page.evaluate(() => {
      const tabs = Array.from(document.querySelectorAll('button'));
      const activeTab = tabs.find(t => t.textContent.includes('Active'));
      activeTab?.click();
    });
    await new Promise((r) => setTimeout(r, 200));

    const activeFilterWorks = await page.evaluate(() => {
      const text = document.body.innerText;
      return text.includes('Ship v1.0 release notes') && !text.includes('Design system review');
    });
    log('Filter Tab: Active', activeFilterWorks, 'Shows only active tasks');

    // Click Completed
    await page.evaluate(() => {
      const tabs = Array.from(document.querySelectorAll('button'));
      const completedTab = tabs.find(t => t.textContent.includes('Completed'));
      completedTab?.click();
    });
    await new Promise((r) => setTimeout(r, 200));

    const completedFilterWorks = await page.evaluate(() => {
      const text = document.body.innerText;
      return text.includes('Design system review') && !text.includes('Ship v1.0 release notes');
    });
    log('Filter Tab: Completed', completedFilterWorks, 'Shows only completed tasks');

    // Click All
    await page.evaluate(() => {
      const tabs = Array.from(document.querySelectorAll('button'));
      const allTab = tabs.find(t => t.textContent.includes('All'));
      allTab?.click();
    });
    await new Promise((r) => setTimeout(r, 200));

    const allFilterWorks = await page.evaluate(() => {
      const text = document.body.innerText;
      return text.includes('Design system review') && text.includes('Ship v1.0 release notes');
    });
    log('Filter Tab: All', allFilterWorks, 'Shows all tasks');

    // 7. Test Search Bar
    console.log('Testing Search Bar...');
    const searchInput = await page.$('input[placeholder*="Search tasks"]');
    await searchInput.type('user guide');
    await new Promise((r) => setTimeout(r, 200));

    const searchFilters = await page.evaluate(() => {
      const text = document.body.innerText;
      return text.includes('Ship v1.0 release notes and user guide') && !text.includes('Submit quarter financial');
    });
    log('Search Filter by Text', searchFilters, 'Matches only matching task');

    // Clear search using clear button (✕)
    const clearSearchBtn = await page.$('button[aria-label="Clear search"]');
    if (clearSearchBtn) {
      await clearSearchBtn.click();
      await new Promise((r) => setTimeout(r, 200));
      const searchCleared = await page.evaluate(() => {
        return document.body.innerText.includes('Submit quarter financial');
      });
      log('Clear Search Button', searchCleared, 'All tasks restored after clearing search');
    } else {
      log('Clear Search Button', false, 'Clear button not found');
    }

    // 8. Test Page Refresh & LocalStorage Persistence
    console.log('Testing LocalStorage Persistence across Page Refresh...');
    await page.reload({ waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 300));

    const persistenceWorks = await page.evaluate(() => {
      const text = document.body.innerText;
      const hasEdited = text.includes('Ship v1.0 release notes and user guide');
      const hasDeleted = !text.includes('Setup development workspace');
      return hasEdited && hasDeleted;
    });
    log('LocalStorage Persistence after Refresh', persistenceWorks, 'Persisted edited task and deleted state');

    // 9. Test Dark Mode Toggle
    console.log('Testing Dark Mode Toggle...');
    const toggleDarkBtn = await page.$('header button[aria-label*="dark"], header button[aria-label*="light"]');
    if (toggleDarkBtn) {
      await toggleDarkBtn.click();
      await new Promise((r) => setTimeout(r, 300));

      const isDarkMode = await page.evaluate(() => {
        return document.documentElement.classList.contains('dark');
      });
      log('Toggle Dark Mode', isDarkMode, 'HTML root has .dark class');

      // Screenshot dark mode
      const darkScreenshotPath = path.join(ARTIFACT_DIR, '02-dark-mode.png');
      await page.screenshot({ path: darkScreenshotPath });
      log('Capture Dark Mode Screenshot', true, darkScreenshotPath);

      // Refresh to verify dark mode choice is persisted
      await page.reload({ waitUntil: 'networkidle0' });
      await new Promise((r) => setTimeout(r, 300));
      const darkPersisted = await page.evaluate(() => {
        return document.documentElement.classList.contains('dark');
      });
      log('Dark Mode Persistence after Refresh', darkPersisted, 'Remembers dark mode preference in localStorage');
    } else {
      log('Toggle Dark Mode', false, 'Toggle button not found');
    }

  } catch (err) {
    console.error('Test execution error:', err);
    log('Overall Test Execution', false, err.message);
  } finally {
    await browser.close();
    console.log('\n--- FINAL TEST RESULTS SUMMARY ---');
    console.table(results);
  }
}

runTests();
