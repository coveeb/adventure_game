const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let health = 100;
let gold = 0;
let stage = 1;

//  Colors (plain ANSI codes, no npm packages needed)
const color = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

//  Helpers: typing animation & delays 
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function typeText(text, speed = 20) {
  return new Promise((resolve) => {
    let i = 0;
    const interval = setInterval(() => {
      process.stdout.write(text[i]);
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        process.stdout.write('\n');
        resolve();
      }
    }, speed);
  });
}

function clearScreen() {
  console.clear();
}

function statusBar() {
  return `${color.dim}HP: ${color.reset}${healthColor()}${health}${color.reset}   ${color.dim}Gold: ${color.reset}${color.yellow}${gold}${color.reset}`;
}

function healthColor() {
  if (health >= 70) return color.green;
  if (health >= 30) return color.yellow;
  return color.red;
}

const story = {
  1: { text: 'You stand at the edge of a dark forest. Three paths lie ahead.',
    choices: {
      1: { label: 'Take the narrow left trail', result: 'You find a rusty sword!', gold: 10 },
      2: { label: 'Walk straight through the thick brush', result: 'A wolf attacks you!', health: -15 },
      3: { label: 'Follow the right path along the stream', result: 'You find a peaceful spring and rest.', health: 10 }
    }
  },
  2: { text: 'You arrive at an abandoned village. A faint light glows in one house.',
    choices: {
      1: { label: 'Investigate the house with the light', result: 'You find a hidden stash of gold!', gold: 20 },
      2: { label: 'Search the other houses', result: 'You disturb a nest of spiders!', health: -10 },
      3: { label: 'Leave the village and continue on the road', result: 'You find a small inn to rest.', health: 5 }
    }
  },
  3: { text: 'You reach a rocky mountain pass. Three paths lie ahead.',
    choices: {
      1: { label: 'Climb the steep cliff face', result: 'You slip and fall!', health: -20 },
      2: { label: 'Take the long way around', result: 'Safe but tiring.', health: -5 },
      3: { label: 'Cross the rope bridge', result: 'You cross safely and find a coin pouch.', gold: 15 }
    }
  },
  4: { text: 'You arrive at a castle gate. A guard demands a toll.',
    choices: {
      1: { label: 'Pay the toll', result: 'You pay the guard and enter.', gold: -10 },
      2: { label: 'Try to sneak past the guard', result: 'The guard catches you!', health: -20 },
      3: { label: 'Challenge the guard to a duel', result: 'You defeat the guard and take his gold!', gold: 25 }
    }
  },
  5: { text: 'You find yourself in a grand hall with three doors.',
    choices: {
      1: { label: 'Enter the left door', result: 'You find a treasure chest!', gold: 30 },
      2: { label: 'Enter the right door', result: 'You find a trap!', health: -25 },
      3: { label: 'Enter the center door', result: 'You find a mysterious artifact!', gold: 25 }
    }
  },
  6: { text: 'You reach the final chamber. A dragon awaits!',
    choices: {
      1: { label: 'Fight the dragon', result: 'You slay the dragon!', gold: 50 },
      2: { label: 'Run away', result: 'You flee from the dragon!', health: -10 },
      3: { label: 'Offer the dragon a gift', result: 'The dragon accepts your gift and gives you treasure!', gold: 40 }
    }
  }
};

async function playStage() {
  if (health <= 0) {
    clearScreen();
    await typeText(`${color.red}${color.bold} You have perished in your adventure. Game Over.${color.reset}`, 25);
    rl.close();
    return;
  }

  if (stage > 6) {
    await endGame();
    return;
  }

  clearScreen();
  console.log(statusBar());
  console.log(`${color.cyan}${'='.repeat(50)}${color.reset}\n`);

  const currentStage = story[stage];
  await typeText(`${color.white}${currentStage.text}${color.reset}`, 20);
  await sleep(300);
  console.log('');

  // Reveal choices one at a time
  const keys = Object.keys(currentStage.choices);
  for (const key of keys) {
    await sleep(250);
    console.log(`${color.magenta}${key}.${color.reset} ${currentStage.choices[key].label}`);
  }

  rl.question(`\n${color.dim}Choose an option (1, 2, or 3): ${color.reset}`, async (choice) => {
    const selectedChoice = currentStage.choices[choice.trim()];

    if (!selectedChoice) {
      console.log(`${color.red}Invalid choice. Please select 1, 2, or 3.${color.reset}`);
      await sleep(800);
      playStage();
      return;
    }

    console.log('');
    await typeText(`${color.yellow}${selectedChoice.result}${color.reset}`, 20);

    if (selectedChoice.health) {
      health += selectedChoice.health;
      const sign = selectedChoice.health > 0 ? '+' : '';
      console.log(`${color.dim}Health ${sign}${selectedChoice.health} → ${health}${color.reset}`);
    }
    if (selectedChoice.gold) {
      gold += selectedChoice.gold;
      const sign = selectedChoice.gold > 0 ? '+' : '';
      console.log(`${color.dim}Gold ${sign}${selectedChoice.gold} → ${gold}${color.reset}`);
    }

    await sleep(1600);
    stage++;
    playStage();
  });
}

async function endGame() {
  clearScreen();
  await typeText(`${color.green}${color.bold} Congratulations! You have completed the adventure.${color.reset}`, 20);
  console.log(`\nFinal Health: ${healthColor()}${health}${color.reset}`);
  console.log(`Final Gold: ${color.yellow}${gold}${color.reset}\n`);

  await sleep(500);

  if (gold >= 70) {
    await typeText(`${color.yellow}You are a wealthy adventurer! ${color.reset}`, 25);
  } else if (health >= 70) {
    await typeText(`${color.green}You survived with good health! Well done!${color.reset}`, 25);
  } else {
    await typeText(`${color.dim}You barely made it alive. Better luck next time!${color.reset}`, 25);
  }

  console.log(`\n${color.cyan}Thank you for playing!${color.reset}`);
  rl.close();
}

async function start() {
  clearScreen();
  await typeText(`${color.bold}${color.cyan}  Welcome to the Adventure Quest! ${color.reset}`, 30);
  await sleep(300);
  await typeText('Make your choices wisely. Your health and gold will change your fate.', 20);
  await sleep(1200);
  playStage();
}

start();