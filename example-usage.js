// Example usage of the GitHub Repomix API
import fetch from 'node-fetch';
import fs from 'fs';

async function downloadRepository(githubUrl, outputFileName = 'repository_output.txt') {
  try {
    console.log(`🔄 Processing repository: ${githubUrl}`);
    
    const response = await fetch('http://localhost:3001/process', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ githubUrl })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`API Error: ${errorData.error}`);
    }

    // Get the file content as buffer
    const buffer = await response.buffer();
    
    // Save to file
    fs.writeFileSync(outputFileName, buffer);
    
    console.log(`✅ Repository processed successfully!`);
    console.log(`📄 Output saved to: ${outputFileName}`);
    console.log(`📊 File size: ${(buffer.length / 1024).toFixed(2)} KB`);
    
    return outputFileName;
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    throw error;
  }
}

// Example usage
async function main() {
  try {
    // Example 1: Small repository
    await downloadRepository(
      'https://github.com/microsoft/calculator', 
      'calculator_repo.txt'
    );
    
    console.log('\n' + '='.repeat(50) + '\n');
    
    // Example 2: Another repository
    await downloadRepository(
      'https://github.com/facebook/react', 
      'react_repo.txt'
    );
    
  } catch (error) {
    console.error('Main execution failed:', error.message);
  }
}

// Uncomment the line below to run the examples
// main();

export { downloadRepository };