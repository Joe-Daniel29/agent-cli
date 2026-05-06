import fs from "fs";
import path from "path";
import { exec } from "child_process";

export function write_file(filePath, content) {
    try {
        const fullPath = path.resolve(process.cwd(), filePath);
        const directory = path.dirname(fullPath);

        if (!fs.existsSync(directory)) {
            fs.mkdirSync(directory, { recursive: true });
        }

        fs.writeFileSync(fullPath, content, "utf-8");
        return `Success: Created file at ${filePath}`;
    } catch (error) {
        return `Failed to write file: ${error.message}`;
    }
}

export function make_dir(dirPath) {
    try {
        const fullPath = path.resolve(process.cwd(), dirPath);
        if (fs.existsSync(fullPath)) {
            return `Directory ${dirPath} already exists.`;
        }
        fs.mkdirSync(fullPath, { recursive: true });
        return `Success: Directory created at ${dirPath}`;
    } catch (error) {
        return `Failed to create directory: ${error.message}`;
    }
}

export function open_browser(filePath) {
    return new Promise((resolve) => {
        try {
            const fullPath = path.resolve(process.cwd(), filePath);
            if (!fs.existsSync(fullPath)) {
                return resolve(`Failed: File ${filePath} does not exist.`);
            }

            let command = "";
            if (process.platform === "win32") {
                command = `start "" "${fullPath}"`;
            } else if (process.platform === "darwin") {
                command = `open "${fullPath}"`;
            } else {
                command = `xdg-open "${fullPath}"`;
            }

            exec(command, (err) => {
                if (err) {
                    resolve(`Failed to open browser: ${err.message}`);
                } else {
                    resolve(`Success: Opened ${filePath} in browser.`);
                }
            });
        } catch (error) {
            resolve(`Failed to open browser: ${error.message}`);
        }
    });
}
