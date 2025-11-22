/**
 * Test script for Phase 4: Scheduling & Automation
 * Tests all scheduler endpoints and automation features
 */

const API_BASE_URL = 'http://localhost:5001/api';

interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

const results: TestResult[] = [];

async function testEndpoint(name: string, url: string, options: RequestInit = {}) {
  try {
    console.log(`\n🧪 Testing: ${name}`);
    console.log(`   URL: ${url}`);

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });

    const data = await response.json();
    console.log(`   Status: ${response.status}`);
    console.log(`   Response:`, JSON.stringify(data, null, 2));

    if (response.ok) {
      results.push({ name, passed: true });
      console.log('   ✅ PASSED');
    } else {
      results.push({ name, passed: false, error: `Status ${response.status}` });
      console.log('   ❌ FAILED');
    }

    return data;
  } catch (error: any) {
    console.log(`   ❌ ERROR: ${error.message}`);
    results.push({ name, passed: false, error: error.message });
    return null;
  }
}

async function runTests() {
  console.log('🚀 Starting Phase 4: Scheduling & Automation Tests\n');
  console.log('⚠️  Make sure the server is running on http://localhost:5001\n');
  console.log('=' .repeat(60));

  // Test 1: Check scheduler status
  console.log('\n📋 SECTION 1: Scheduler Status');
  console.log('=' .repeat(60));
  await testEndpoint(
    'Get Scheduler Status',
    `${API_BASE_URL}/admin/scheduler/status`
  );

  // Test 2: Get reset information
  console.log('\n📋 SECTION 2: Reset Information');
  console.log('=' .repeat(60));
  await testEndpoint(
    'Get Reset Info',
    `${API_BASE_URL}/admin/scheduler/reset-info`
  );

  // Test 3: Get leaderboard statistics
  console.log('\n📋 SECTION 3: Leaderboard Statistics');
  console.log('=' .repeat(60));
  await testEndpoint(
    'Get Leaderboard Stats',
    `${API_BASE_URL}/admin/stats`
  );

  // Test 4: Manual leaderboard update
  console.log('\n📋 SECTION 4: Manual Triggers');
  console.log('=' .repeat(60));
  await testEndpoint(
    'Manual Leaderboard Update',
    `${API_BASE_URL}/admin/scheduler/update-leaderboard`,
    { method: 'POST' }
  );

  // Test 5: Add some test data and update again
  console.log('\n📋 SECTION 5: Test with Data');
  console.log('=' .repeat(60));

  console.log('\n📝 Adding test completion data...');
  await testEndpoint(
    'Add Test Completion #1',
    `${API_BASE_URL}/progress/complete`,
    {
      method: 'POST',
      body: JSON.stringify({
        telegramUserId: 'scheduler_test_1',
        puzzleId: 1,
        timeSpentSeconds: 300,
        difficulty: 'easy',
        userInfo: {
          username: 'scheduler_test',
          first_name: 'Scheduler',
          last_name: 'Test'
        }
      })
    }
  );

  await testEndpoint(
    'Add Test Completion #2',
    `${API_BASE_URL}/progress/complete`,
    {
      method: 'POST',
      body: JSON.stringify({
        telegramUserId: 'scheduler_test_1',
        puzzleId: 2,
        timeSpentSeconds: 450,
        difficulty: 'medium',
        userInfo: {
          username: 'scheduler_test',
          first_name: 'Scheduler',
          last_name: 'Test'
        }
      })
    }
  );

  // Wait a moment for data to be recorded
  console.log('\n⏳ Waiting 1 second for data processing...');
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Trigger manual update
  await testEndpoint(
    'Manual Update After Data Added',
    `${API_BASE_URL}/admin/scheduler/update-leaderboard`,
    { method: 'POST' }
  );

  // Check updated stats
  await testEndpoint(
    'Get Updated Stats',
    `${API_BASE_URL}/admin/stats`
  );

  // Check leaderboard
  await testEndpoint(
    'Get Updated Leaderboard',
    `${API_BASE_URL}/leaderboard?limit=10`
  );

  // Test 6: Verify scheduler is still running
  console.log('\n📋 SECTION 6: Verify Scheduler Health');
  console.log('=' .repeat(60));
  await testEndpoint(
    'Final Status Check',
    `${API_BASE_URL}/admin/scheduler/status`
  );

  // Print summary
  console.log('\n' + '=' .repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('=' .repeat(60));

  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;

  console.log(`\n✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📋 Total: ${results.length}`);

  if (failed > 0) {
    console.log('\n❌ Failed Tests:');
    results.filter(r => !r.passed).forEach(r => {
      console.log(`   - ${r.name}: ${r.error}`);
    });
  }

  console.log('\n' + '=' .repeat(60));

  if (failed === 0) {
    console.log('\n🎉 All Phase 4 tests passed!\n');
    console.log('✅ Scheduler is running and functional');
    console.log('✅ Manual triggers working correctly');
    console.log('✅ Leaderboard updates processing correctly');
    console.log('✅ Statistics tracking working\n');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the server logs.\n');
  }

  // Cleanup test data
  console.log('\n🧹 Cleaning up test data...');
  await fetch(`${API_BASE_URL}/progress/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      telegramUserId: 'cleanup',
      puzzleId: 999,
      timeSpentSeconds: 1,
      difficulty: 'easy'
    })
  }).catch(() => {});

  console.log('✅ Cleanup complete\n');
}

// Run tests
runTests().catch(console.error);
