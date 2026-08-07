import * as vscode from 'vscode';
import { exec } from 'child_process';
import * as path from 'path';
import * as os from 'os'; // Import the operating system module

export function activate(context: vscode.ExtensionContext) {
    
    let disposable = vscode.commands.registerCommand('spectrum.runParser', () => {
        const activeEditor = vscode.window.activeTextEditor;
        
        if (!activeEditor) {
            vscode.window.showErrorMessage('No active file to parse.');
            return;
        }

        if (activeEditor.document.isDirty) {
            activeEditor.document.save();
        }

        const filePath = activeEditor.document.fileName;
        
        // 1. Determine the correct binary name based on the OS platform
        let binaryName = 'spectrum-parser'; // Default fallback for Linux
        const platform = os.platform();

        if (platform === 'win32') {
            binaryName = 'spec.exe';
        } else if (platform === 'darwin') {
            binaryName = 'spec-mac';
        } else if (platform === 'linux') {
            binaryName = 'spec-linux';
        }

        // 2. Resolve the full path to the extension's local bin folder
        const parserExecutable = path.join(context.extensionPath, 'bin', binaryName);
        
        const command = `"${parserExecutable}" "${filePath}"`;

        const outputChannel = vscode.window.createOutputChannel("Spectrum Parser");
        outputChannel.clear();
        outputChannel.show(true);
        outputChannel.appendLine(`[OS Detected]: ${platform}`);
        outputChannel.appendLine(`[Executing]: ${command}\n`);

        exec(command, (error, stdout, stderr) => {
            if (error) {
                outputChannel.appendLine(`[Error]: ${error.message}`);
                vscode.window.showErrorMessage('Parser execution failed.');
                return;
            }
            if (stderr) {
                outputChannel.appendLine(`[Stderr]: ${stderr}`);
            }
            if (stdout) {
                outputChannel.appendLine(stdout);
            }
            vscode.window.showInformationMessage('Parser finished successfully!');
        });
    });

    context.subscriptions.push(disposable);
}
