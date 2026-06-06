const vscode = require('vscode');
const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic.default({
  apiKey: 'TU_API_KEY_AQUI'
});

function activate(context) {
  const provider = new ChatViewProvider(context.extensionUri);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('extension-ai.chatView', provider)
  );
}

class ChatViewProvider {
  constructor(extensionUri) {
    this._extensionUri = extensionUri;
  }

  resolveWebviewView(webviewView) {
    webviewView.webview.options = { enableScripts: true };
    webviewView.webview.html = getWebviewContent();

    webviewView.webview.onDidReceiveMessage(async (message) => {
      if (message.command === 'ask') {
        const response = await client.messages.create({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1024,
          messages: [{ role: 'user', content: message.text }]
        });
        webviewView.webview.postMessage({
          command: 'response',
          text: response.content[0].text
        });
      }
    });
  }
}

function getWebviewContent() {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: sans-serif; margin: 0; display: flex; flex-direction: column; height: 100vh; background: #1e1e1e; color: #fff; }
    #messages { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
    .msg { padding: 10px 14px; border-radius: 12px; max-width: 80%; white-space: pre-wrap; font-size: 13px; }
    .user { background: #0078d4; align-self: flex-end; }
    .ai { background: #2d2d2d; align-self: flex-start; }
    #input-area { display: flex; padding: 12px; gap: 8px; background: #252526; }
    #input { flex: 1; padding: 10px; border-radius: 8px; border: none; background: #3c3c3c; color: #fff; font-size: 13px; }
    #send { padding: 10px 16px; background: #0078d4; color: white; border: none; border-radius: 8px; cursor: pointer; }
  </style>
</head>
<body>
  <div id="messages"><div class="msg ai">¡Hola! Soy tu agente IA. ¿En qué te puedo ayudar?</div></div>
  <div id="input-area">
    <input id="input" type="text" placeholder="Escribe tu mensaje..." />
    <button id="send">Enviar</button>
  </div>
  <script>
    const vscode = acquireVsCodeApi();
    const messages = document.getElementById('messages');
    const input = document.getElementById('input');

    document.getElementById('send').addEventListener('click', sendMessage);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') sendMessage(); });

    function sendMessage() {
      const text = input.value.trim();
      if (!text) return;
      addMessage(text, 'user');
      input.value = '';
      addMessage('Pensando...', 'ai');
      vscode.postMessage({ command: 'ask', text });
    }

    function addMessage(text, type) {
      const div = document.createElement('div');
      div.className = 'msg ' + type;
      div.textContent = text;
      messages.appendChild(div);
      messages.scrollTop = messages.scrollHeight;
    }

    window.addEventListener('message', e => {
      const last = messages.lastElementChild;
      if (last && last.textContent === 'Pensando...') last.remove();
      addMessage(e.data.text, 'ai');
    });
  </script>
</body>
</html>`;
}

function deactivate() {}
module.exports = { activate, deactivate };