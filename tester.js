#!/usr/bin/env node

import { SerialPort, ReadlineParser } from 'serialport'
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'

function hslToRgb(h, s, l) {
	let r, g, b;

	if (s === 0) {
		r = g = b = l; // achromatic
	} else {
		const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
		const p = 2 * l - q;
		r = hueToRgb(p, q, h + 1 / 3);
		g = hueToRgb(p, q, h);
		b = hueToRgb(p, q, h - 1 / 3);
	}

	return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

function hueToRgb(p, q, t) {
	if (t < 0) t += 1;
	if (t > 1) t -= 1;
	if (t < 1 / 6) return p + (q - p) * 6 * t;
	if (t < 1 / 2) return q;
	if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
	return p;
}

const runTester = async (serialPort, mode = "rainbow") => {
	const port = new SerialPort({
		path: serialPort,
		baudRate: 9600,
	});

	const parser = port.pipe(new ReadlineParser({ delimiter: "\n" }))

	// Read the port data
	port.on("open", () => {
		console.log('serial port open at ' + port.path);
	});

	parser.on('data', (data) => {
		console.log('[RECEIVED]', data.toString())
	});

	const pixelCols = 8;
	const columns = 16;
	let offset = 0;
	await new Promise((r) => setTimeout(r, 2000))
	while (true) {
		await new Promise((r) => setTimeout(r, 100))
		for (let column = 0; column < columns; column++) {
			if (column >= pixelCols) continue
			for (let row = 1; row <= 5; row++) {
				let col
				if (mode === "rainbow") {
					col = hslToRgb(Math.min((columns - column - offset) / columns, 1), .80, .50)
				} else {
					col = [35, 99, 57]
				}
				const cellNum = row + column * 5
				// console.log(col, row, column, cellNum.toString(), column + offset)
				console.log("[SENDING]", cellNum.toString() + "." + col.join(","))
				port.write(cellNum.toString() + "." + col.join(",") + "\n", (err) => {
					if (err) {
						return console.error('Error on write: ', err.message);
					}
				})
				await new Promise((r) => setTimeout(r, 2000))
			}
		}
		offset = offset >= columns ? 0 : offset + 1
	}
}

const yargsInstance = yargs(hideBin(process.argv))
	.usage('Usage: $0 <command> [options]')
	.command("run <serialPort>", "Run tester",
		yargs => yargs
			.positional("serialPort", {
				description: `The serial port to use`,
				type: "string",
				demandOption: true,
			})
			.option("mode", {
				alias: "m",
				type: "string",
				describe: "The mode to run the tester in",
				choices: ["rainbow", "green"],
			}),

		async (args) => {
			console.log(args)
			await runTester(args.serialPort, args.mode)
		}
	)
	.demandCommand(1)
	.fail((msg, err) => {
		if (!err) {
			yargsInstance.showHelp()
			console.log()
			console.log()
			console.error(`   +----`)
			console.error(`   | ${msg}`)
			console.error(`   +----`)
			console.log()
		} else {
			throw err
		}
		
		process.exit(1)
	})

yargsInstance.parse()
