// load-test.js
// Simple Node.js script to test load capacity

const axios = require('axios');

// Configuration
const BASE_URL = process.env.BASE_URL || 'http://localhost:8020';
const TOTAL_REQUESTS = process.env.TOTAL_REQUESTS || 100;
const CONCURRENT_REQUESTS = process.env.CONCURRENT_REQUESTS || 10;

// Sample questionnaire data
const sampleResponses = [
  { questionId: "D1", questionText: "Gender", answer: "Male" },
  { questionId: "D2", questionText: "Email Address", answer: "test@example.com" },
  { questionId: "D3", questionText: "Age", answer: 25 },
  { questionId: "D4", questionText: "Last Exam Marks (%)", answer: 85 },
  { questionId: "D5", questionText: "District", answer: "Mumbai" },
  { questionId: "D6", questionText: "State", answer: "Maharashtra" },
  { questionId: "D7", questionText: "Country", answer: "India" },
  { questionId: "D8", questionText: "Area of residence", answer: "Urban" },
  { questionId: "D9", questionText: "Birth Order", answer: "Middle Child" },
  { questionId: "D10", questionText: "Department name", answer: "Computer Science" },
  { questionId: "D11", questionText: "12th Class Subject Stream", answer: "Science (PCM)" },
  { questionId: "D12", questionText: "Type of family", answer: "Nuclear" },
  { questionId: "D13", questionText: "Parent's marital status", answer: "Married" },
  { questionId: "D14", questionText: "Mother's education", answer: "Graduate" },
  { questionId: "D15", questionText: "Father's education", answer: "Post graduate" },
  { questionId: "D16", questionText: "Family Income (Annually)", answer: "Rs. 6,00,001 - Rs. 12,00,000" },
  { questionId: "D17", questionText: "Accommodation Type", answer: "Hostel" },
  { questionId: "D18", questionText: "Category", answer: "General" },
  { questionId: "D19", questionText: "Are you a Morning Bird or Night Owl?", answer: "I'm alive after midnight" },
  { questionId: "D20", questionText: "What's your vibe on sexual orientation?", answer: "Heterosexual" },
  { questionId: "D21", questionText: "Your take in parties?", answer: "Love them! I'm the life of the party" },
  { questionId: "D22", questionText: "Beach or mountain?", answer: "Mountain soul" },
  { questionId: "D23", questionText: "Course you are enrolled in", answer: "B.Tech Computer Science" },
  { questionId: "S_1_1", questionText: "[Family Dynamics & Relationships] Relations with some family member got strained", answer: 3 },
  { questionId: "S_1_2", questionText: "[Family Dynamics & Relationships] Family member interfered in personal matters", answer: 2 },
  { questionId: "S_1_3", questionText: "[Family Dynamics & Relationships] Family environment got tense", answer: 4 },
  { questionId: "S_2_1", questionText: "[Financial & Material Concerns] Theft of wealth and property", answer: 1 },
  { questionId: "S_2_2", questionText: "[Financial & Material Concerns] The major financial trouble arose", answer: 2 },
  { questionId: "S_3_1", questionText: "[Social Relationships & Peer Issues] Serious differences arose with a friend or neighbour", answer: 3 },
  { questionId: "S_4_1", questionText: "[Academic Performance & Educational Stress] Passed exam with poor marks", answer: 5 },
  { questionId: "S_4_2", questionText: "[Academic Performance & Educational Stress] Failed in examination", answer: 6 }
];

async function submitQuestionnaire() {
  try {
    const response = await axios.post(`${BASE_URL}/api/submit-questionnaire`, {
      responses: sampleResponses
    });
    return { success: true, sessionId: response.data.session_id, status: response.status };
  } catch (error) {
    return { success: false, error: error.message, status: error.response?.status };
  }
}

async function runLoadTest() {
  console.log(`Starting load test with ${TOTAL_REQUESTS} total requests, ${CONCURRENT_REQUESTS} concurrent requests`);
  console.log(`Target URL: ${BASE_URL}`);
  
  const startTime = Date.now();
  let successCount = 0;
  let failureCount = 0;
  
  // Create batches of concurrent requests
  for (let i = 0; i < TOTAL_REQUESTS; i += CONCURRENT_REQUESTS) {
    const batchSize = Math.min(CONCURRENT_REQUESTS, TOTAL_REQUESTS - i);
    const promises = [];
    
    for (let j = 0; j < batchSize; j++) {
      promises.push(submitQuestionnaire());
    }
    
    const results = await Promise.all(promises);
    results.forEach(result => {
      if (result.success) {
        successCount++;
        console.log(`✓ Request successful - Session ID: ${result.sessionId}`);
      } else {
        failureCount++;
        console.log(`✗ Request failed - Status: ${result.status}, Error: ${result.error}`);
      }
    });
    
    // Small delay between batches to avoid overwhelming the server
    if (i + batchSize < TOTAL_REQUESTS) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  const endTime = Date.now();
  const duration = (endTime - startTime) / 1000; // in seconds
  
  console.log('\n=== LOAD TEST RESULTS ===');
  console.log(`Total requests: ${TOTAL_REQUESTS}`);
  console.log(`Successful requests: ${successCount}`);
  console.log(`Failed requests: ${failureCount}`);
  console.log(`Success rate: ${((successCount / TOTAL_REQUESTS) * 100).toFixed(2)}%`);
  console.log(`Total duration: ${duration.toFixed(2)} seconds`);
  console.log(`Requests per second: ${(TOTAL_REQUESTS / duration).toFixed(2)}`);
}

// Run the test
runLoadTest().catch(console.error);