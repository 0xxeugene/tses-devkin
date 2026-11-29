import { BlockType, KidsLesson, SimulationStep, ValidationResult } from "./types";

function coordKey(x: number, y: number) {
  return `${x},${y}`;
}

export function runBlockProgram(
  lesson: KidsLesson,
  blocks: BlockType[]
): ValidationResult {
  const { challenge } = lesson;
  const obstacleSet = new Set(challenge.obstacles.map((o) => coordKey(o.x, o.y)));
  const gemSet = new Set(challenge.gems.map((g) => coordKey(g.x, g.y)));
  const collectedGems = new Set<string>();

  let x = challenge.start.x;
  let y = challenge.start.y;
  let boxValue: string | undefined;
  let usedLoop = false;
  let usedCondition = false;
  let usedVariable = false;
  let hitObstacle = false;
  let outOfBounds = false;

  const steps: SimulationStep[] = [{ x, y, blockIndex: -1 }];

  // Expand repeat_2 / repeat_3 blocks cleanly so kids see each step animate
  const expanded: { block: BlockType; originalIndex: number }[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b === "repeat_2" || b === "repeat_3") {
      usedLoop = true;
      const count = b === "repeat_2" ? 2 : 3;
      const next = blocks[i + 1];
      if (next && next !== "repeat_2" && next !== "repeat_3") {
        for (let r = 0; r < count; r++) {
          expanded.push({ block: next, originalIndex: i + 1 });
        }
        i++; // consumed next block
      }
    } else {
      expanded.push({ block: b, originalIndex: i });
    }
  }

  for (const item of expanded) {
    const { block, originalIndex } = item;
    let nx = x;
    let ny = y;
    let action: string | undefined;
    let collectedGem: string | undefined;

    if (block === "move_right") nx += 1;
    else if (block === "move_left") nx -= 1;
    else if (block === "move_up") ny -= 1;
    else if (block === "move_down") ny += 1;
    else if (block === "jump") action = "hop";
    else if (block === "sparkle") action = "sparkle";
    else if (block === "sound") action = "cheer";
    else if (block === "set_var_star") {
      usedVariable = true;
      boxValue = "⭐";
      action = "var_star";
    } else if (block === "if_gem") {
      usedCondition = true;
      const key = coordKey(x, y);
      if (gemSet.has(key)) {
        collectedGems.add(key);
        collectedGem = key;
        action = "sparkle";
      } else {
        action = "scan_empty";
      }
    }

    // Bounds check
    if (nx < 0 || ny < 0 || nx >= challenge.gridSize || ny >= challenge.gridSize) {
      outOfBounds = true;
      steps.push({ x, y, outOfBounds: true, blockIndex: originalIndex });
      break;
    }

    // Obstacle check
    if (obstacleSet.has(coordKey(nx, ny))) {
      hitObstacle = true;
      steps.push({ x, y, hitObstacle: true, blockIndex: originalIndex });
      break;
    }

    x = nx;
    y = ny;

    // Auto-collect gems if condition is not required; otherwise if_gem collects it
    const curKey = coordKey(x, y);
    if (!challenge.requireCondition && gemSet.has(curKey) && !collectedGems.has(curKey)) {
      collectedGems.add(curKey);
      collectedGem = curKey;
    }

    steps.push({
      x,
      y,
      collectedGem,
      action,
      variableValue: boxValue,
      blockIndex: originalIndex,
    });
  }

  const reachedGoal = x === challenge.goal.x && y === challenge.goal.y && !hitObstacle && !outOfBounds;
  const collectedAllGems = collectedGems.size === gemSet.size;

  let metConceptRequirement = true;
  let conceptHint = "";
  if (challenge.requireLoop && !usedLoop) {
    metConceptRequirement = false;
    conceptHint = "Try using a Loop block (×2 or ×3) to finish this challenge!";
  } else if (challenge.requireCondition && !usedCondition) {
    metConceptRequirement = false;
    conceptHint = "Remember to use the 'If 💎' block when standing on the gem!";
  } else if (challenge.requireVariable && !usedVariable) {
    metConceptRequirement = false;
    conceptHint = "Don't forget to put ⭐ in your Magic Box first!";
  }

  const passed = reachedGoal && collectedAllGems && metConceptRequirement;

  let feedback = "Woohoo! Amazing job! You solved the puzzle!";
  if (hitObstacle) {
    feedback = "Oops! We bumped into an obstacle. Try steering around it!";
  } else if (outOfBounds) {
    feedback = "Whoa! That went off the map. Try one fewer step!";
  } else if (!metConceptRequirement) {
    feedback = conceptHint;
  } else if (!collectedAllGems) {
    feedback = "Almost! Grab the shiny 💎 gem along the way!";
  } else if (!reachedGoal) {
    feedback = `So close! Keep guiding your buddy to the ${challenge.goalEmoji}!`;
  }

  const starsEarned = passed ? (blocks.length <= challenge.maxBlocks ? 3 : 2) : 0;

  return {
    passed,
    reachedGoal,
    collectedAllGems,
    metConceptRequirement,
    feedback,
    steps,
    starsEarned,
  };
}

