const express = require('express');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const path = require('path');

const app = express();
app.use(cookieParser());
app.use(session({
  secret: 'insecure-secret',
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 600000 }
}));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

// In-memory "users"
const users = { 
  admin: 'password123',
  user: 'userpass'
};

// Track login attempts for educational purposes
const loginAttempts = [];

// Serve landing page from public
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Login page with persistent CAPTCHA
app.get('/login', (req, res) => {
  const captcha = req.session.captcha || Math.random().toString(36).substring(2, 8).toUpperCase();
  if (!req.session.captcha) {
    req.session.captcha = captcha;
  }

  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Vulnerable CAPTCHA Demo</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }
        .container {
          background: white;
          border-radius: 12px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          max-width: 500px;
          width: 100%;
          padding: 40px;
        }
        h1 {
          color: #333;
          margin-bottom: 10px;
          font-size: 28px;
        }
        .subtitle {
          color: #e74c3c;
          font-weight: 600;
          margin-bottom: 30px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .warning-icon {
          width: 20px;
          height: 20px;
          background: #e74c3c;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 14px;
        }
        .info-box {
          background: #fff3cd;
          border-left: 4px solid #ffc107;
          padding: 15px;
          margin-bottom: 25px;
          border-radius: 4px;
        }
        .info-box h3 {
          color: #856404;
          font-size: 14px;
          margin-bottom: 8px;
        }
        .info-box p {
          color: #856404;
          font-size: 13px;
          line-height: 1.6;
        }
        .session-info {
          background: #f8f9fa;
          padding: 12px;
          border-radius: 6px;
          margin-bottom: 20px;
          font-size: 12px;
        }
        .session-info strong {
          color: #495057;
        }
        .session-id {
          color: #667eea;
          word-break: break-all;
          font-family: monospace;
          background: white;
          padding: 8px;
          border-radius: 4px;
          margin-top: 5px;
          display: block;
        }
        .form-group {
          margin-bottom: 20px;
        }
        label {
          display: block;
          margin-bottom: 8px;
          color: #333;
          font-weight: 500;
        }
        input {
          width: 100%;
          padding: 12px;
          border: 2px solid #e0e0e0;
          border-radius: 6px;
          font-size: 14px;
          transition: border-color 0.3s;
        }
        input:focus {
          outline: none;
          border-color: #667eea;
        }
        .captcha-display {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 15px;
          border-radius: 6px;
          text-align: center;
          font-size: 24px;
          font-weight: bold;
          letter-spacing: 8px;
          margin-bottom: 10px;
          font-family: monospace;
        }
        button {
          width: 100%;
          padding: 14px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 6px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        button:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
        }
        button:active {
          transform: translateY(0);
        }
        .link-box {
          margin-top: 25px;
          padding: 15px;
          background: #e8f4f8;
          border-radius: 6px;
          text-align: center;
        }
        .link-box a {
          color: #667eea;
          text-decoration: none;
          font-weight: 600;
        }
        .link-box a:hover {
          text-decoration: underline;
        }
        .credentials {
          background: #f1f3f5;
          padding: 12px;
          border-radius: 6px;
          margin-bottom: 20px;
          font-size: 13px;
        }
        .credentials strong {
          color: #495057;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Vulnerable Login</h1>
        <div class="subtitle">
          <span class="warning-icon">!</span>
            Insecure CAPTCHA
        </div>
        
        <div class="info-box">
          <h3>Vulnerability: Reusable CAPTCHA Token</h3>
          <p>This CAPTCHA token is stored in the session and never invalidated after use. An attacker can replay the same token multiple times!</p>
        </div>

        <div class="credentials">
          <strong>Test Credentials:</strong><br>
          Username: <code>admin</code> | Password: <code>password123</code>
        </div>

        <div class="session-info">
          <strong>Your Session ID:</strong>
          <span class="session-id">${req.sessionID}</span>
        </div>

        <form action="/login" method="post">
          <div class="form-group">
            <label>Username</label>
            <input type="text" name="username" placeholder="Enter username" required>
          </div>

          <div class="form-group">
            <label>Password</label>
            <input type="password" name="password" placeholder="Enter password" required>
          </div>

          <div class="form-group">
            <label>CAPTCHA Challenge</label>
            <div class="captcha-display">${captcha}</div>
            <input type="text" name="captcha" placeholder="Enter CAPTCHA code" required>
          </div>

          <button type="submit">🔓 Login</button>
        </form>

        <div class="link-box">
          <p>Ready to exploit this?</p>
          <a href="http://localhost:3001" target="_blank">Open Attacker Box →</a>
        </div>
      </div>
    </body>
    </html>
  `);
});

app.post('/login', (req, res) => {
  const { username, password, captcha } = req.body;
  const timestamp = new Date().toISOString();
  
  // VULNERABILITY: CAPTCHA is only checked, never invalidated!
  if (req.session.captcha === captcha) {
    if (users[username] === password) {
      loginAttempts.push({ timestamp, username, status: 'success', captcha });
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Login Success</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
              min-height: 100vh;
              display: flex;
              justify-content: center;
              align-items: center;
              padding: 20px;
            }
            .container {
              background: white;
              border-radius: 12px;
              box-shadow: 0 20px 60px rgba(0,0,0,0.3);
              max-width: 500px;
              width: 100%;
              padding: 40px;
              text-align: center;
            }
            .success-icon {
              font-size: 72px;
              margin-bottom: 20px;
            }
            h1 { color: #11998e; margin-bottom: 10px; }
            p { color: #666; margin-bottom: 20px; }
            a {
              display: inline-block;
              padding: 12px 30px;
              background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
              color: white;
              text-decoration: none;
              border-radius: 6px;
              font-weight: 600;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="success-icon">✅</div>
            <h1>Welcome, ${username}!</h1>
            <p>Login successful. You are now authenticated.</p>
            <a href="/">← Back to Login</a>
          </div>
        </body>
        </html>
      `);
    } else {
      loginAttempts.push({ timestamp, username, status: 'failed_password', captcha });
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Login Failed</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%);
              min-height: 100vh;
              display: flex;
              justify-content: center;
              align-items: center;
            }
            .container {
              background: white;
              border-radius: 12px;
              padding: 40px;
              text-align: center;
              max-width: 500px;
            }
            h1 { color: #eb3349; }
            a {
              display: inline-block;
              margin-top: 20px;
              padding: 12px 30px;
              background: #eb3349;
              color: white;
              text-decoration: none;
              border-radius: 6px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Invalid Credentials</h1>
            <p>The username or password you entered is incorrect.</p>
            <a href="/">← Try Again</a>
          </div>
        </body>
        </html>
      `);
    }
  } else {
    loginAttempts.push({ timestamp, username, status: 'failed_captcha', captcha });
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>CAPTCHA Failed</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
          }
          .container {
            background: white;
            border-radius: 12px;
            padding: 40px;
            text-align: center;
            max-width: 500px;
          }
          .error-icon { font-size: 72px; margin-bottom: 20px; }
          h1 { color: #f5576c; }
          a {
            display: inline-block;
            margin-top: 20px;
            padding: 12px 30px;
            background: #f5576c;
            color: white;
            text-decoration: none;
            border-radius: 6px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Invalid CAPTCHA</h1>
          <p>The CAPTCHA code you entered is incorrect.</p>
          <a href="/">← Try Again</a>
        </div>
      </body>
      </html>
    `);
  }
});

// API endpoint for attacker box
app.get('/api/attempts', (req, res) => {
  res.json({ attempts: loginAttempts.slice(-10) });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Vulnerable CAPTCHA app running on http://localhost:${PORT}`);
  console.log(`Attacker box should run on http://localhost:3001`);
});
