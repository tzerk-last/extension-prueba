const vscode = require('vscode');
const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic.default({
  apiKey: ''
});

function activate(context) {
  const disposable = vscode.commands.registerCommand('extension-ai.ask', async () => {
    const userInput = await vscode.window.showInputBox({
      prompt: 'Pregúntale algo al agente de IA',
      placeHolder: 'Escribe tu pregunta...'
    });

    if (!userInput) return;

    vscode.window.showInformationMessage('Pensando...');

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{ role: 'user', content: userInput }]
    });

    const respuesta = message.content[0].text;
    vscode.window.showInformationMessage(`Agente: ${respuesta}`);
  });

  context.subscriptions.push(disposable);
}

function deactivate() {}

module.exports = { activate, deactivate };