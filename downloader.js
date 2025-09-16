// cloudflare-worker.js
export default {
  async fetch(request, env, ctx) {
    // Handle CORS preflight requests
    if (request.method === 'OPTIONS') {
      return handleOptions(request);
    }

    // Handle API requests
    if (request.method === 'POST') {
      return handlePostRequest(request);
    }

    // Serve a simple HTML interface for testing
    return new Response(html, {
      headers: {
        'Content-Type': 'text/html',
        'Access-Control-Allow-Origin': '*'
      }
    });
  }
};

// Handle CORS preflight
function handleOptions(request) {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
  });
}

// Handle POST requests for downloading content
async function handlePostRequest(request) {
  try {
    const { url, platform } = await request.json();
    
    if (!url) {
      return new Response(JSON.stringify({ error: 'URL is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      });
    }

    let downloadUrl;
    if (platform === 'instagram' || url.includes('instagram.com')) {
      downloadUrl = await downloadInstagram(url);
    } else if (platform === 'facebook' || url.includes('facebook.com')) {
      downloadUrl = await downloadFacebook(url);
    } else {
      return new Response(JSON.stringify({ error: 'Unsupported platform' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      });
    }

    return new Response(JSON.stringify({ downloadUrl }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  }
}

// Download Instagram content
async function downloadInstagram(url) {
  // Use a free Instagram downloader API
  const apiUrl = `https://api.instagram.com/download?url=${encodeURIComponent(url)}`;
  
  const response = await fetch(apiUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
  });
  
  if (!response.ok) {
    throw new Error('Failed to download Instagram content');
  }
  
  const data = await response.json();
  return data.downloadUrl || data.media || data.url;
}

// Download Facebook content
async function downloadFacebook(url) {
  // Use a free Facebook downloader API
  const apiUrl = `https://www.getfvid.com/downloader?url=${encodeURIComponent(url)}`;
  
  const response = await fetch(apiUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
  });
  
  if (!response.ok) {
    throw new Error('Failed to download Facebook content');
  }
  
  const data = await response.json();
  return data.downloadUrl || data.hd || data.sd || data.url;
}

// Simple HTML interface for testing
const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Social Media Downloader</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f5f5f5;
    }
    .container {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    input, button {
      padding: 10px;
      margin: 10px 0;
      width: 100%;
      box-sizing: border-box;
    }
    button {
      background: #0066cc;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    #result {
      margin-top: 20px;
      word-break: break-all;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Social Media Downloader</h1>
    <select id="platform">
      <option value="instagram">Instagram</option>
      <option value="facebook">Facebook</option>
    </select>
    <input type="url" id="url" placeholder="Enter Instagram or Facebook URL">
    <button onclick="download()">Download</button>
    <div id="result"></div>
  </div>

  <script>
    async function download() {
      const url = document.getElementById('url').value;
      const platform = document.getElementById('platform').value;
      const resultDiv = document.getElementById('result');
      
      if (!url) {
        resultDiv.innerHTML = '<p style="color: red;">Please enter a URL</p>';
        return;
      }
      
      try {
        resultDiv.innerHTML = '<p>Processing...</p>';
        
        const response = await fetch('/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ url, platform })
        });
        
        const data = await response.json();
        
        if (data.error) {
          resultDiv.innerHTML = '<p style="color: red;">Error: ' + data.error + '</p>';
        } else {
          resultDiv.innerHTML = '<p>Download URL: <a href="' + data.downloadUrl + '" target="_blank">' + data.downloadUrl + '</a></p>';
        }
      } catch (error) {
        resultDiv.innerHTML = '<p style="color: red;">Error: ' + error.message + '</p>';
      }
    }
  </script>
</body>
</html>
`;