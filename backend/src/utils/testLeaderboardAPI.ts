/**
 * Test script for Leaderboard API endpoints
 * Run this after starting the server with `npm run dev`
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
    console.log(`   Response:`, JSON.stringify(data, null, 2).substring(0, 200));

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
  console.log('🚀 Starting Leaderboard API Tests\n');
  console.log('⚠️  Make sure the server is running on http://localhost:5001\n');

  // Test 1: Health check
  await testEndpoint('Health Check', `http://localhost:5001/health`);

  // Test 2: Get leaderboard
  await testEndpoint('Get Leaderboard', `${API_BASE_URL}/leaderboard`);

  // Test 3: Get top users
  await testEndpoint('Get Top 10 Users', `${API_BASE_URL}/leaderboard/top/10`);

  // Test 4: Record completion
  const completionData = {
    telegramUserId: 'test_api_user_1',
    puzzleId: 1,
    timeSpentSeconds: 300,
    difficulty: 'easy',
    userInfo: {
      username: 'test_user',
      first_name: 'Test',
      last_name: 'User'
    }
  };

  const completionResult = await testEndpoint(
    'Record Completion',
    `${API_BASE_URL}/progress/complete`,
    {
      method: 'POST',
      body: JSON.stringify(completionData)
    }
  );

  // Test 5: Get user rank
  await testEndpoint(
    'Get User Rank',
    `${API_BASE_URL}/leaderboard/user/test_api_user_1`
  );

  // Test 6: Get user stats
  await testEndpoint(
    'Get User Stats',
    `${API_BASE_URL}/leaderboard/user/test_api_user_1/stats`
  );

  // Test 7: Get user progress history
  await testEndpoint(
    'Get User Progress',
    `${API_BASE_URL}/progress/user/test_api_user_1`
  );

  // Test 8: Get reset info
  await testEndpoint(
    'Get Reset Info',
    `${API_BASE_URL}/leaderboard/reset-info`
  );

  // Test 9: Get leaderboard history
  await testEndpoint(
    'Get Leaderboard History',
    `${API_BASE_URL}/leaderboard/history?weeks=2`
  );

  // Add more completions to test leaderboard
  console.log('\n📝 Adding more test data...');
  for (let i = 2; i <= 5; i++) {
    await testEndpoint(
      `Record Completion #${i}`,
      `${API_BASE_URL}/progress/complete`,
      {
        method: 'POST',
        body: JSON.stringify({
          telegramUserId: `test_api_user_${i}`,
          puzzleId: i,
          timeSpentSeconds: 300 + i * 30,
          difficulty: i % 2 === 0 ? 'medium' : 'easy',
          userInfo: {
            username: `user${i}`
          }
        })
      }
    );
  }

  // Test 10: Get updated leaderboard
  await testEndpoint(
    'Get Updated Leaderboard',
    `${API_BASE_URL}/leaderboard?limit=10`
  );

  // Print summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(50));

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

  console.log('\n' + '='.repeat(50));

  if (failed === 0) {
    console.log('\n🎉 All tests passed!\n');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the server logs.\n');
  }
}

// Run tests
runTests().catch(console.error);
