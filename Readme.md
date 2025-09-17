# Ring Sizer Tester

This is a small program that will send a series of commands to the ring sizer to test it.

## Usage

Clone this repo and run `pnpm install` to install the dependencies.
Then run `pnpm test` to run the tester. Or use the command below

```bash
node tester.js run /dev/tty.usbserial-1130
```

## Modes

### Rainbow

This mode will send a rainbow of colors to the ring sizer. - This is the default mode.
```bash
node tester.js run /dev/tty.usbserial-1130 --mode rainbow
```

### Green

This mode will send a green color to the ring sizer.
```bash
node tester.js run /dev/tty.usbserial-1130 --mode green
```
