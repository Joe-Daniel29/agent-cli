import "dotenv/config";
import readline from "readline";
import chalk from "chalk";
import { Agent } from "./agent.js";
import { 
    showWelcomeBanner, 
    startSpinner, 
    stopSpinner, 
    showThink, 
    showAction, 
    showDone, 
    showError, 
    showWait,
    showLog
} from "./ui.js";

const apiKey = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY;
if (!apiKey) {
    showError("GEMINI_API_KEY is not set in the environment variables.");
    process.exit(1);
}

const agent = new Agent(apiKey.split(",")[0]);

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

showWelcomeBanner();

function promptUser() {
    rl.question(chalk.greenBright("\n❯ "), async (input) => {
        const command = input.trim();
        
        if (command.toLowerCase() === "exit" || command.toLowerCase() === "quit") {
            console.log(chalk.yellow("Goodbye!"));
            rl.close();
            process.exit(0);
        }
        
        if (command) {
            startSpinner("Agent is thinking...");
            await agent.process(command, (response) => {
                const phase = response.phase;
                const msg = response.message;
                
                if (phase === "THINK") {
                    showThink(msg);
                    startSpinner("Executing thought process...");
                } else if (phase === "ACTION") {
                    showAction(response.action_name, msg);
                    startSpinner(`Running ${response.action_name}...`);
                } else if (phase === "DONE") {
                    showDone(msg);
                } else if (phase === "ERROR") {
                    showError(msg);
                } else if (phase === "WAIT") {
                    showWait(msg);
                    startSpinner("Waiting...");
                } else {
                    showLog(`[${phase}] ${msg}`);
                }
            });
            stopSpinner();
        }
        
        promptUser();
    });
}

promptUser();
