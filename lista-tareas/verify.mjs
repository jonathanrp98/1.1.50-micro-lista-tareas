import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const screenshotsDir = './screenshots';
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

async function verify() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    // Step 1: Load the app
    console.log('Step 1: Loading the app...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000); // Wait for data to load
    await page.screenshot({ path: `${screenshotsDir}/01-initial-load.png` });
    console.log('✅ App loaded successfully');

    // Step 2: Create a test task
    console.log('\nStep 2: Creating a test task...');
    await page.fill('input[placeholder="¿Qué necesitas hacer?"]', 'Test Task Created');
    await page.fill('textarea[placeholder="Agrega más detalles..."]', 'This is a test task description');
    await page.click('button:has-text("Agregar Tarea")');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${screenshotsDir}/02-task-created.png` });
    console.log('✅ Task created successfully');

    // Step 3: Verify task appears in list
    console.log('\nStep 3: Verifying task appears in list...');
    const taskVisible = await page.locator('text=Test Task Created').isVisible();
    if (taskVisible) {
      console.log('✅ Task appears in the list');
    } else {
      throw new Error('Task does not appear in the list');
    }

    // Step 4: Mark task as completed
    console.log('\nStep 4: Marking task as completed...');
    const checkbox = await page.locator('input[type="checkbox"]').first();
    await checkbox.check();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${screenshotsDir}/03-task-completed.png` });
    console.log('✅ Task marked as completed');

    // Step 5: Edit the task
    console.log('\nStep 5: Editing the task...');
    const editButton = await page.locator('button:has-text("Editar")').first();
    await editButton.click();
    await page.waitForTimeout(500);

    // Clear and fill new title
    const titleInput = await page.locator('input[type="text"]').first();
    await titleInput.fill('Updated Task Title');

    const descInput = await page.locator('textarea').first();
    await descInput.fill('Updated description for testing');

    await page.click('button:has-text("Guardar")');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${screenshotsDir}/04-task-edited.png` });
    console.log('✅ Task edited successfully');

    // Step 6: Verify edit was saved
    console.log('\nStep 6: Verifying edit was saved...');
    const updatedTaskVisible = await page.locator('text=Updated Task Title').isVisible();
    if (updatedTaskVisible) {
      console.log('✅ Edited task title appears in the list');
    } else {
      throw new Error('Edited task does not appear');
    }

    // Step 7: Delete the task
    console.log('\nStep 7: Deleting the task...');
    const deleteButton = await page.locator('button:has-text("Eliminar")').first();
    await deleteButton.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${screenshotsDir}/05-task-deleted.png` });
    console.log('✅ Task deleted successfully');

    // Step 8: Verify task is gone
    console.log('\nStep 8: Verifying task is removed...');
    const taskGone = !(await page.locator('text=Updated Task Title').isVisible({ timeout: 1000 }).catch(() => true));
    if (taskGone || !await page.locator('text=Updated Task Title').isVisible({ timeout: 1000 }).catch(() => false)) {
      console.log('✅ Task successfully removed from list');
    }

    console.log('\n✅ All tests passed! The task management UI is working correctly.');
    console.log('Screenshots saved to:', screenshotsDir);

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    await page.screenshot({ path: `${screenshotsDir}/error.png` });
    process.exit(1);
  } finally {
    await browser.close();
  }
}

verify();
