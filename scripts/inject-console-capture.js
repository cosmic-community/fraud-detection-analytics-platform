const fs = require('fs');
const path = require('path');

function injectConsoleScript() {
  try {
    const buildDir = path.join(process.cwd(), '.next');
    const staticDir = path.join(buildDir, 'static');
    const htmlFiles = [];
    
    // Find all HTML files in the build directory
    function findHtmlFiles(dir) {
      if (!fs.existsSync(dir)) return;
      
      const files = fs.readdirSync(dir);
      for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
          findHtmlFiles(filePath);
        } else if (file.endsWith('.html')) {
          htmlFiles.push(filePath);
        }
      }
    }
    
    findHtmlFiles(buildDir);
    
    const scriptTag = '<script src="/dashboard-console-capture.js"></script>';
    let injectedCount = 0;
    
    // Inject script into each HTML file
    htmlFiles.forEach(filePath => {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Only inject if not already present
      if (!content.includes('dashboard-console-capture.js')) {
        // Try to inject in head, fallback to body
        if (content.includes('<head>')) {
          content = content.replace('<head>', `<head>\n  ${scriptTag}`);
        } else if (content.includes('<body>')) {
          content = content.replace('<body>', `<body>\n  ${scriptTag}`);
        } else {
          // Fallback: inject at the beginning of the file
          content = scriptTag + '\n' + content;
        }
        
        fs.writeFileSync(filePath, content);
        injectedCount++;
      }
    });
    
    console.log(`Console capture script injected into ${injectedCount} HTML files`);
    
  } catch (error) {
    console.error('Error injecting console capture script:', error);
  }
}

// Run if called directly
if (require.main === module) {
  injectConsoleScript();
}

module.exports = injectConsoleScript;