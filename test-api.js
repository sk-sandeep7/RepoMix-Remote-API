// Simple test script to verify the API is working
import fetch from 'node-fetch';

async function testAPI() {
  try {
    console.log('Testing API...');
    
    // Test the root endpoint
    const response = await fetch('http://localhost:3001/');
    if (response.ok) {
      const data = await response.json();
      console.log('✅ API is working!');
      console.log('API Response:', JSON.stringify(data, null, 2));
    } else {
      console.log('❌ API returned status:', response.status);
    }
  } catch (error) {
    console.log('❌ Error connecting to API:', error.message);
    console.log('Make sure the server is running on port 3001');
  }
}

testAPI();