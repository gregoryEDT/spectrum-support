"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
const vscode = __importStar(require("vscode"));
const child_process_1 = require("child_process");
const path = __importStar(require("path"));
const os = __importStar(require("os")); // Import the operating system module
function activate(context) {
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
            binaryName = 'spec-win.exe';
        }
        else if (platform === 'darwin') {
            binaryName = 'spec-mac';
        }
        else if (platform === 'linux') {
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
        (0, child_process_1.exec)(command, (error, stdout, stderr) => {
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
//# sourceMappingURL=extension.js.map