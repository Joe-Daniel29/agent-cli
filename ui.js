import chalk from "chalk";
import boxen from "boxen";
import ora from "ora";

let currentSpinner = null;

export function showWelcomeBanner() {
    console.clear();
    console.log(
        boxen(chalk.cyan.bold("🚀 AI Web Developer CLI\n") + chalk.gray("Powered by Gemini"), {
            padding: 1,
            margin: 1,
            borderStyle: "round",
            borderColor: "cyan",
            title: "Welcome",
            titleAlignment: "center"
        })
    );
    console.log(chalk.yellow("Type 'exit' or 'quit' to close the application.\n"));
}

export function startSpinner(text) {
    if (currentSpinner) {
        currentSpinner.stop();
    }
    currentSpinner = ora({
        text: chalk.blue(text),
        spinner: "dots",
        color: "cyan"
    }).start();
}

export function updateSpinner(text) {
    if (currentSpinner) {
        currentSpinner.text = chalk.blue(text);
    }
}

export function stopSpinner() {
    if (currentSpinner) {
        currentSpinner.stop();
        currentSpinner = null;
    }
}

export function showThink(message) {
    stopSpinner();
    console.log(chalk.magenta("🧠 [THINKING] ") + chalk.dim(message));
}

export function showAction(actionName, details) {
    stopSpinner();
    console.log(chalk.yellow(`🛠️  [ACTION] Executing ${chalk.bold(actionName)}...`));
    console.log(chalk.gray(`   ↳ ${details}`));
}

export function showDone(message) {
    stopSpinner();
    console.log("\n" + boxen(chalk.green("✅ " + message), {
        padding: 1,
        borderColor: "green",
        borderStyle: "round"
    }) + "\n");
}

export function showError(message) {
    stopSpinner();
    console.log(chalk.red("\n❌ [ERROR] ") + chalk.redBright(message) + "\n");
}

export function showWait(message) {
    stopSpinner();
    console.log(chalk.cyan("⏳ [WAIT] ") + chalk.dim(message));
}

export function showLog(message) {
    stopSpinner();
    console.log(chalk.white(message));
}
