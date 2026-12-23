class SearchNode {
  constructor(state, parent = null, pathCost = 0, action = 'START', depth = 0) {
    this.state = state;
    this.parent = parent;
    this.pathCost = pathCost;
    this.action = action;
    this.depth = depth;
  }
}

class MinHeap {
  constructor() {
    this.heap = [];
    this.order = 0;
  }
  push(node, priority = node.pathCost) {
    this.heap.push({ cost: priority, order: this.order++, node });
    this._up(this.heap.length - 1);
  }
  pop() {
    if (this.heap.length === 0) return null;
    const top = this.heap[0];
    const bottom = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = bottom;
      this._down(0);
    }
    return top.node;
  }
  peek() {
    return this.heap.length > 0 ? this.heap[0].node : null;
  }
  size() {
    return this.heap.length;
  }
  _up(i) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this._compare(i, p) < 0) {
        [this.heap[i], this.heap[p]] = [this.heap[p], this.heap[i]];
        i = p;
      } else break;
    }
  }
  _down(i) {
    const len = this.heap.length;
    while ((i << 1) + 1 < len) {
      let left = (i << 1) + 1;
      let right = left + 1;
      let best = left;
      if (right < len && this._compare(right, left) < 0) best = right;
      if (this._compare(best, i) < 0) {
        [this.heap[i], this.heap[best]] = [this.heap[best], this.heap[i]];
        i = best;
      } else break;
    }
  }
  _compare(a, b) {
    if (this.heap[a].cost !== this.heap[b].cost) {
      return this.heap[a].cost - this.heap[b].cost;
    }
    return this.heap[a].order - this.heap[b].order;
  }
  toSortedArray() {
    return [...this.heap]
      .sort((a, b) => a.cost !== b.cost ? a.cost - b.cost : a.order - b.order)
      .map(x => x.node);
  }
}

const PROBLEMS = {
  '8puzzle': {
    id: '8puzzle',
    name: 'Bài toán 8-Puzzle',
    subtitle: 'Xếp các ô số 1-8 và ô trống 0 về vị trí đích',
    defaultState: [1, 2, 3, 4, 0, 6, 7, 5, 8],
    goalState: [1, 2, 3, 4, 5, 6, 7, 8, 0],
    presets: [
      { id: 'default', name: '★ Đề bài mặc định: (1, 2, 3, 4, 0, 6, 7, 5, 8)', state: [1, 2, 3, 4, 0, 6, 7, 5, 8] },
      { id: 'lbs_notebook', name: '★ Local Beam Search (K=2): (1, 2, 3, 0, 4, 6, 7, 5, 8)', state: [1, 2, 3, 0, 4, 6, 7, 5, 8] },
      { id: 'ucs_notebook', name: '★ Đề bài nâng cao: (1, 3, 6, 5, 0, 2, 4, 7, 8)', state: [1, 3, 6, 5, 0, 2, 4, 7, 8] }
    ],
    formatState: (state) => `(${state.join(', ')})`,
    stateToKey: (state) => state.join(','),
    beamScore: (state) => {
      const goal = [1, 2, 3, 4, 5, 6, 7, 8, 0];
      let correct = 0;
      for (let i = 0; i < 9; i++) {
        if (state[i] !== 0 && state[i] === goal[i]) correct++;
      }
      return correct;
    },
    heuristic: function(state) {
      let distance = 0;
      for (let i = 0; i < 9; i++) {
        const value = state[i];
        if (value === 0) continue;
        const currentRow = Math.floor(i / 3);
        const currentCol = i % 3;
        const goalIdx = this.goalState.indexOf(value);
        const goalRow = Math.floor(goalIdx / 3);
        const goalCol = goalIdx % 3;
        distance += Math.abs(currentRow - goalRow) + Math.abs(currentCol - goalCol);
      }
      return distance;
    },
    isGoal: function(state) {
      for (let i = 0; i < 9; i++) {
        if (state[i] !== this.goalState[i]) return false;
      }
      return true;
    },
    expand: function(node, algo) {
      const children = [];
      const state = node.state;
      const zeroIdx = state.indexOf(0);
      const row = Math.floor(zeroIdx / 3);
      const col = zeroIdx % 3;

      const actions = (algo === 'UCS' || algo === 'DLS' || algo === 'IDS' || algo === 'RBFS') ? [
        { dr: -1, dc: 0, name: 'UP', cost: 1 },
        { dr: 1, dc: 0, name: 'DOWN', cost: 1 },
        { dr: 0, dc: -1, name: 'LEFT', cost: 2 },
        { dr: 0, dc: 1, name: 'RIGHT', cost: 2 }
      ] : [
        { dr: -1, dc: 0, name: 'UP', cost: 1 },
        { dr: 1, dc: 0, name: 'DOWN', cost: 1 },
        { dr: 0, dc: -1, name: 'LEFT', cost: 1 },
        { dr: 0, dc: 1, name: 'RIGHT', cost: 1 }
      ];

      for (const m of actions) {
        const nr = row + m.dr;
        const nc = col + m.dc;
        if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
          const newIdx = nr * 3 + nc;
          const nextState = [...state];
          nextState[zeroIdx] = nextState[newIdx];
          nextState[newIdx] = 0;

          children.push(new SearchNode(nextState, node, node.pathCost + m.cost, m.name, node.depth + 1));
        }
      }
      return children;
    },
    renderVisual: function(state, container, action, parentState) {
      container.innerHTML = '';
      const board = document.createElement('div');
      board.className = 'puzzle-board';

      state.forEach((val, idx) => {
        const tile = document.createElement('div');
        tile.className = `puzzle-tile ${val === 0 ? 'empty' : ''}`;

        if (parentState && val !== 0) {
          const prevZeroIdx = parentState.indexOf(0);
          if (idx === prevZeroIdx) tile.classList.add('moved');
        }

        if (val !== 0 && val === this.goalState[idx]) {
          tile.classList.add('correct');
        }

        tile.textContent = val !== 0 ? val : '';
        board.appendChild(tile);
      });

      container.appendChild(board);
    }
  },

  'vacuum': {
    id: 'vacuum',
    name: 'Bài toán Máy hút bụi',
    subtitle: 'Hút sạch bụi ở 2 phòng A và B',
    defaultState: ['A', 'D', 'D'],
    goalState: ['B', 'C', 'C'],
    presets: [
      { id: 'default', name: '★ Mặc định: (A, D, D)', state: ['A', 'D', 'D'] },
      { id: 'p1', name: 'Phòng B bẩn: (A, C, D)', state: ['A', 'C', 'D'] },
      { id: 'p2', name: 'Phòng A bẩn: (B, D, C)', state: ['B', 'D', 'C'] },
      { id: 'p3', name: 'Máy ở B, 2 phòng bẩn: (B, D, D)', state: ['B', 'D', 'D'] }
    ],
    formatState: (state) => `(${state.join(', ')})`,
    stateToKey: (state) => state.join(','),
    beamScore: (state) => (state[1] === 'C' ? 1 : 0) + (state[2] === 'C' ? 1 : 0),
    heuristic: function(state) {
      const [, roomA, roomB] = state;
      let h = 0;
      if (roomA === 'D') h += 1;
      if (roomB === 'D') h += 1;
      return h;
    },
    isGoal: function(state) {
      return state[0] === this.goalState[0] && state[1] === this.goalState[1] && state[2] === this.goalState[2];
    },
    expand: function(node, algo) {
      const children = [];
      const [pos, roomA, roomB] = node.state;
      const actions = [];

      let suckCost = 1;
      let moveCost = 1;
      if (algo === 'UCS' || algo === 'DLS' || algo === 'IDS') {
        suckCost = 2;
        moveCost = 1;
      } else if (algo === 'ASTAR' || algo === 'RBFS') {
        suckCost = 1;
        moveCost = 2;
      }

      if (pos === 'A') {
        if (roomA === 'D') actions.push({ name: 'SUCK', cost: suckCost });
        actions.push({ name: 'RIGHT', cost: moveCost });
      } else if (pos === 'B') {
        if (roomB === 'D') actions.push({ name: 'SUCK', cost: suckCost });
        actions.push({ name: 'LEFT', cost: moveCost });
      }

      for (const act of actions) {
        let nPos = pos;
        let nA = roomA;
        let nB = roomB;

        if (act.name === 'SUCK') {
          if (pos === 'A') nA = 'C';
          else nB = 'C';
        } else if (act.name === 'RIGHT') {
          nPos = 'B';
        } else if (act.name === 'LEFT') {
          nPos = 'A';
        }

        children.push(new SearchNode([nPos, nA, nB], node, node.pathCost + act.cost, act.name, node.depth + 1));
      }
      return children;
    },
    renderVisual: function(state, container) {
      container.innerHTML = '';
      const wrap = document.createElement('div');
      wrap.className = 'vacuum-room-wrap';

      const [pos, roomA, roomB] = state;
      const rooms = [
        { id: 'A', name: 'Phòng A', isDirty: roomA === 'D', hasVacuum: pos === 'A' },
        { id: 'B', name: 'Phòng B', isDirty: roomB === 'D', hasVacuum: pos === 'B' }
      ];

      rooms.forEach(r => {
        const box = document.createElement('div');
        box.className = `vacuum-room ${r.isDirty ? 'dirty' : 'clean'} ${r.hasVacuum ? 'active-vacuum' : ''}`;
        box.innerHTML = `
          <div class="room-title">${r.name}</div>
          <div class="room-status-badge ${r.isDirty ? 'badge-dirty' : 'badge-clean'}">
            ${r.isDirty ? '🍂 Bẩn (D)' : '✨ Sạch (C)'}
          </div>
          <div class="room-vacuum-slot">
            ${r.hasVacuum ? '<div class="vacuum-agent">🧹 Máy hút bụi</div>' : '<div class="vacuum-empty-slot"></div>'}
          </div>
        `;
        wrap.appendChild(box);
      });

      container.appendChild(wrap);
    }
  }
};

if (typeof window !== 'undefined') {
  window.PROBLEMS = PROBLEMS;
}

let currentProblemId = '8puzzle';
let currentAlgorithm = 'BFS';
let currentState = [...PROBLEMS['8puzzle'].defaultState];
let dlsLimit = 2;
let beamK = 2;
let nondetLimit = 5;
let unobsLimit = 15;
let partialLimit = 15;
let foundDepthLimit = null;
let searchStatus = 'FOUND';

let traceSteps = [];          
let solutionPath = [];        

let currentStepIndex = 0;
let isPlaying = false;
let playTimer = null;
let stepDelay = 400;

function getCurrentProblem() {
  return PROBLEMS[currentProblemId];
}

function buildSolutionPath(finalNode) {
  if (!finalNode) return null;
  const path = [];
  let curr = finalNode;
  while (curr !== null) {
    path.push({
      state: curr.state,
      action: curr.action,
      cost: curr.pathCost,
      depth: curr.depth,
      parentState: curr.parent ? curr.parent.state : null
    });
    curr = curr.parent;
  }
  path.reverse();
  return path;
}

function DLS(startState, problem, limit, maxSteps = 200000) {
  const steps = [];
  const initialNode = new SearchNode([...startState], null, 0, 'START', 0);
  const pathStates = new Set([problem.stateToKey(startState)]);
  const visitedNodes = new Set();
  const pendingStack = [];
  let stepCounter = 1;
  let finalNode = null;

  function makeFrontierSnapshot(goalReached) {
    return (stepCounter <= 200 || goalReached)
      ? pendingStack.slice(-30).map(n => ({ state: n.state, action: n.action, cost: n.pathCost }))
      : [];
  }

  function recursiveDLS(node, remLimit) {
    if (steps.length >= maxSteps) {
      return 'CUTOFF';
    }

    const currKey = problem.stateToKey(node.state);
    const goalReached = problem.isGoal(node.state);

    if (goalReached) {
      steps.push({
        step: stepCounter++,
        node: node,
        action: '-',
        nextState: null,
        resultType: 'SUCCESS',
        cost: node.pathCost,
        depth: node.depth,
        isGoal: true,
        isCutoff: false,
        frontierSnapshot: makeFrontierSnapshot(true),
        frontierCount: pendingStack.length,
        exploredCount: visitedNodes.size,
        parentState: node.parent ? node.parent.state : null
      });
      finalNode = node;
      return 'FOUND';
    }

    if (remLimit === 0) {
      steps.push({
        step: stepCounter++,
        node: node,
        action: '-',
        nextState: null,
        resultType: 'CUTOFF',
        cost: node.pathCost,
        depth: node.depth,
        isGoal: false,
        isCutoff: true,
        frontierSnapshot: makeFrontierSnapshot(false),
        frontierCount: pendingStack.length,
        exploredCount: visitedNodes.size,
        parentState: node.parent ? node.parent.state : null
      });
      return 'CUTOFF';
    }

    visitedNodes.add(currKey);

    let cutoffOccurred = false;
    const children = problem.expand(node, 'DLS');
    const validChildren = [];

    for (const child of children) {
      const childKey = problem.stateToKey(child.state);
      if (!pathStates.has(childKey)) {
        validChildren.push(child);
      }
    }

    if (validChildren.length === 0) {
      steps.push({
        step: stepCounter++,
        node: node,
        action: '-',
        nextState: null,
        resultType: 'FAILURE',
        cost: node.pathCost,
        depth: node.depth,
        isGoal: false,
        isCutoff: false,
        frontierSnapshot: makeFrontierSnapshot(false),
        frontierCount: pendingStack.length,
        exploredCount: visitedNodes.size,
        parentState: node.parent ? node.parent.state : null
      });
      return 'FAILURE';
    }

    for (let i = validChildren.length - 1; i >= 0; i--) {
      pendingStack.push(validChildren[i]);
    }

    for (const child of validChildren) {
      pendingStack.pop();

      steps.push({
        step: stepCounter++,
        node: node,
        action: child.action,
        nextState: child.state,
        resultType: 'RECURSIVE',
        cost: node.pathCost,
        depth: node.depth,
        isGoal: false,
        isCutoff: false,
        frontierSnapshot: makeFrontierSnapshot(false),
        frontierCount: pendingStack.length,
        exploredCount: visitedNodes.size,
        parentState: node.parent ? node.parent.state : null
      });

      const childKey = problem.stateToKey(child.state);
      pathStates.add(childKey);
      const res = recursiveDLS(child, remLimit - 1);
      pathStates.delete(childKey);

      if (res === 'CUTOFF') {
        cutoffOccurred = true;
      } else if (res === 'FOUND') {
        return 'FOUND';
      }
    }

    return cutoffOccurred ? 'CUTOFF' : 'FAILURE';
  }

  const status = recursiveDLS(initialNode, Math.max(0, limit));

  return {
    steps,
    solutionPath: buildSolutionPath(finalNode),
    finalNode,
    totalExplored: visitedNodes.size,
    status
  };
}

function IDS(startState, problem, maxDepth = 30) {
  const MAX_SPACE_SAFETY = 200000;
  const allSteps = [];

  for (let limit = 0; limit <= maxDepth; limit++) {
    const budget = MAX_SPACE_SAFETY - allSteps.length;
    if (budget <= 0) {
      return {
        steps: allSteps,
        solutionPath: null,
        finalNode: null,
        totalExplored: 0,
        status: 'CUTOFF',
        foundLimit: limit - 1
      };
    }

    const res = DLS(startState, problem, limit, budget);
    const offset = allSteps.length;
    for (const s of res.steps) {
      s.step = offset + s.step;
      s.iterLimit = limit;
      allSteps.push(s);
    }

    if (res.status === 'FOUND') {
      return {
        steps: allSteps,
        solutionPath: res.solutionPath,
        finalNode: res.finalNode,
        totalExplored: res.totalExplored,
        status: 'FOUND',
        foundLimit: limit
      };
    }

    if (res.status === 'FAILURE') {
      return {
        steps: allSteps,
        solutionPath: null,
        finalNode: null,
        totalExplored: res.totalExplored,
        status: 'FAILURE',
        foundLimit: limit
      };
    }
  }

  return {
    steps: allSteps,
    solutionPath: null,
    finalNode: null,
    totalExplored: 0,
    status: 'CUTOFF',
    foundLimit: maxDepth
  };
}

function GBFS(startState, problem) {
  const MAX_SPACE_SAFETY = 200000;
  const steps = [];
  const initialNode = new SearchNode([...startState], null, 0, 'START', 0);
  const startKey = problem.stateToKey(startState);
  const startH = problem.heuristic(startState);

  const heap = new MinHeap();
  heap.push(initialNode, startH);

  const frontierStates = new Map([[startKey, startH]]);
  const explored = new Set();
  let stepCounter = 1;
  let finalNode = null;

  while (heap.size() > 0 && steps.length < MAX_SPACE_SAFETY) {
    const hNode = heap.heap[0].cost;
    const currentNode = heap.pop();
    const currKey = problem.stateToKey(currentNode.state);

    if (!frontierStates.has(currKey) || frontierStates.get(currKey) !== hNode) {
      continue;
    }
    frontierStates.delete(currKey);

    const goalReached = problem.isGoal(currentNode.state);
    const fCount = frontierStates.size;

    const sampleFrontier = (stepCounter <= 200 || goalReached)
      ? heap.toSortedArray()
          .filter(n => {
            const k = problem.stateToKey(n.state);
            return frontierStates.has(k) && frontierStates.get(k) === problem.heuristic(n.state);
          })
          .slice(0, 30)
          .map(n => ({
            state: n.state,
            action: n.action,
            cost: n.pathCost,
            h: problem.heuristic(n.state)
          }))
      : [];

    steps.push({
      step: stepCounter++,
      node: currentNode,
      action: currentNode.action,
      cost: currentNode.pathCost,
      depth: currentNode.depth,
      h: hNode,
      isGoal: goalReached,
      isCutoff: false,
      frontierSnapshot: sampleFrontier,
      frontierCount: fCount,
      exploredCount: explored.size,
      parentState: currentNode.parent ? currentNode.parent.state : null
    });

    if (goalReached) {
      finalNode = currentNode;
      break;
    }

    explored.add(currKey);

    const children = problem.expand(currentNode, 'GBFS');
    for (const child of children) {
      const childKey = problem.stateToKey(child.state);
      const childH = problem.heuristic(child.state);

      if (!explored.has(childKey)) {
        if (!frontierStates.has(childKey) || childH < frontierStates.get(childKey)) {
          frontierStates.set(childKey, childH);
          heap.push(child, childH);
        }
      }
    }
  }

  return {
    steps,
    solutionPath: buildSolutionPath(finalNode),
    finalNode,
    totalExplored: explored.size,
    status: finalNode ? 'FOUND' : 'FAILURE'
  };
}

function ASTAR(startState, problem) {
  const MAX_SPACE_SAFETY = 200000;
  const steps = [];
  const initialNode = new SearchNode([...startState], null, 0, 'START', 0);
  const startKey = problem.stateToKey(startState);
  const startH = problem.heuristic(startState);
  const startF = startH;

  const heap = new MinHeap();
  heap.push(initialNode, startF);

  const gScore = new Map([[startKey, 0]]);
  const frontierKeys = new Set([startKey]);
  const explored = new Set();
  let stepCounter = 1;
  let finalNode = null;

  while (heap.size() > 0 && steps.length < MAX_SPACE_SAFETY) {
    const fNode = heap.heap[0].cost;
    const currentNode = heap.pop();
    const currKey = problem.stateToKey(currentNode.state);

    if (currentNode.pathCost !== gScore.get(currKey)) {
      continue;
    }
    frontierKeys.delete(currKey);

    const hNode = problem.heuristic(currentNode.state);
    const goalReached = problem.isGoal(currentNode.state);
    const fCount = frontierKeys.size;

    const sampleFrontier = (stepCounter <= 200 || goalReached)
      ? heap.toSortedArray()
          .filter(n => {
            const k = problem.stateToKey(n.state);
            return frontierKeys.has(k) && n.pathCost === gScore.get(k);
          })
          .slice(0, 30)
          .map(n => {
            const ch = problem.heuristic(n.state);
            return {
              state: n.state,
              action: n.action,
              cost: n.pathCost,
              h: ch,
              f: n.pathCost + ch
            };
          })
      : [];

    steps.push({
      step: stepCounter++,
      node: currentNode,
      action: currentNode.action,
      cost: currentNode.pathCost,
      depth: currentNode.depth,
      h: hNode,
      f: fNode,
      isGoal: goalReached,
      isCutoff: false,
      frontierSnapshot: sampleFrontier,
      frontierCount: fCount,
      exploredCount: explored.size,
      parentState: currentNode.parent ? currentNode.parent.state : null
    });

    if (goalReached) {
      finalNode = currentNode;
      break;
    }

    explored.add(currKey);

    const children = problem.expand(currentNode, 'ASTAR');
    for (const child of children) {
      const childKey = problem.stateToKey(child.state);
      const newG = child.pathCost;

      if (newG < (gScore.has(childKey) ? gScore.get(childKey) : Infinity)) {
        gScore.set(childKey, newG);
        const hChild = problem.heuristic(child.state);
        const fChild = newG + hChild;
        explored.delete(childKey);
        frontierKeys.add(childKey);
        heap.push(child, fChild);
      }
    }
  }

  return {
    steps,
    solutionPath: buildSolutionPath(finalNode),
    finalNode,
    totalExplored: explored.size,
    status: finalNode ? 'FOUND' : 'FAILURE'
  };
}

function RBFS(startState, problem) {
  const MAX_SPACE_SAFETY = 200000;
  const steps = [];
  const initialNode = new SearchNode([...startState], null, 0, 'START', 0);
  const startH = problem.heuristic(startState);
  const pathStates = new Set([problem.stateToKey(startState)]);
  const visitedNodes = new Set();
  let stepCounter = 1;
  let finalNode = null;

  function recursiveRBFS(node, g, f, fLimit) {
    if (steps.length >= MAX_SPACE_SAFETY) {
      return [null, Infinity];
    }

    const currKey = problem.stateToKey(node.state);
    const hNode = problem.heuristic(node.state);

    if (problem.isGoal(node.state)) {
      steps.push({
        step: stepCounter++,
        node: node,
        action: node.action,
        nextState: null,
        cost: g,
        depth: node.depth,
        h: hNode,
        f: f,
        fLimit: fLimit,
        bestF: f,
        altF: Infinity,
        resultType: 'SUCCESS',
        isGoal: true,
        isCutoff: false,
        frontierSnapshot: [],
        frontierCount: 0,
        exploredCount: visitedNodes.size,
        parentState: node.parent ? node.parent.state : null
      });
      finalNode = node;
      return [node, f];
    }

    visitedNodes.add(currKey);

    const rawChildren = problem.expand(node, 'RBFS');
    const children = [];
    for (const child of rawChildren) {
      const cKey = problem.stateToKey(child.state);
      if (!pathStates.has(cKey)) {
        const ch = problem.heuristic(child.state);
        const cf = Math.max(child.pathCost + ch, f);
        children.push({
          node: child,
          g: child.pathCost,
          h: ch,
          f: cf
        });
      }
    }

    if (children.length === 0) {
      steps.push({
        step: stepCounter++,
        node: node,
        action: '-',
        nextState: null,
        cost: g,
        depth: node.depth,
        h: hNode,
        f: f,
        fLimit: fLimit,
        bestF: Infinity,
        altF: Infinity,
        resultType: 'FAILURE',
        isGoal: false,
        isCutoff: false,
        frontierSnapshot: [],
        frontierCount: 0,
        exploredCount: visitedNodes.size,
        parentState: node.parent ? node.parent.state : null
      });
      return [null, Infinity];
    }

    while (true) {
      if (steps.length >= MAX_SPACE_SAFETY) {
        return [null, Infinity];
      }

      children.sort((a, b) => a.f - b.f);
      const best = children[0];
      const alternative = children.length > 1 ? children[1].f : Infinity;
      const isBacktrack = (best.f === Infinity || best.f > fLimit);

      const sampleFrontier = (stepCounter <= 200)
        ? children.slice(0, 30).map(n => ({
            state: n.node.state,
            action: n.node.action,
            cost: n.g,
            h: n.h,
            f: n.f
          }))
        : [];

      steps.push({
        step: stepCounter++,
        node: node,
        action: best.node.action,
        nextState: best.node.state,
        cost: g,
        depth: node.depth,
        h: hNode,
        f: f,
        fLimit: fLimit,
        bestF: best.f,
        altF: alternative,
        resultType: isBacktrack ? 'BACKTRACK' : 'RECURSIVE',
        isGoal: false,
        isCutoff: isBacktrack,
        frontierSnapshot: sampleFrontier,
        frontierCount: children.length,
        exploredCount: visitedNodes.size,
        parentState: node.parent ? node.parent.state : null
      });

      if (isBacktrack) {
        return [null, best.f];
      }

      const bestKey = problem.stateToKey(best.node.state);
      pathStates.add(bestKey);
      const [result, newF] = recursiveRBFS(
        best.node,
        best.g,
        best.f,
        Math.min(fLimit, alternative)
      );
      pathStates.delete(bestKey);

      best.f = newF;
      if (result !== null) {
        return [result, best.f];
      }
    }
  }

  const [resNode] = recursiveRBFS(initialNode, 0, startH, Infinity);

  return {
    steps,
    solutionPath: buildSolutionPath(finalNode || resNode),
    finalNode: finalNode || resNode,
    totalExplored: visitedNodes.size,
    status: (finalNode || resNode) ? 'FOUND' : 'FAILURE'
  };
}

function HILL_CLIMBING(startState, problem) {
  const MAX_STEPS = 2000;
  const steps = [];
  let current = new SearchNode([...startState], null, 0, 'START', 0);
  let stepCounter = 1;
  let finalNode = null;
  let status = 'LOCAL_OPT';

  while (steps.length < MAX_STEPS) {
    const currH = problem.heuristic(current.state);
    const goalReached = problem.isGoal(current.state);

    if (goalReached) {
      steps.push({
        step: stepCounter++,
        node: current,
        action: current.action,
        nextState: null,
        cost: current.pathCost,
        depth: current.depth,
        h: currH,
        bestH: currH,
        resultType: 'SUCCESS',
        isGoal: true,
        isCutoff: false,
        frontierSnapshot: [],
        frontierCount: 0,
        exploredCount: stepCounter - 1,
        parentState: current.parent ? current.parent.state : null
      });
      finalNode = current;
      status = 'FOUND';
      break;
    }

    const neighbors = problem.expand(current, 'HC');
    if (!neighbors.length) {
      steps.push({
        step: stepCounter++,
        node: current,
        action: '-',
        nextState: null,
        cost: current.pathCost,
        depth: current.depth,
        h: currH,
        bestH: currH,
        resultType: 'FAILURE',
        isGoal: false,
        isCutoff: false,
        frontierSnapshot: [],
        frontierCount: 0,
        exploredCount: stepCounter - 1,
        parentState: current.parent ? current.parent.state : null
      });
      status = 'FAILURE';
      break;
    }

    let bestChild = neighbors[0];
    let bestH = problem.heuristic(bestChild.state);
    for (let i = 1; i < neighbors.length; i++) {
      const ch = problem.heuristic(neighbors[i].state);
      if (ch < bestH) {
        bestH = ch;
        bestChild = neighbors[i];
      }
    }

    const sortedNeighbors = [...neighbors]
      .map(n => ({
        state: n.state,
        action: n.action,
        cost: n.pathCost,
        h: problem.heuristic(n.state)
      }))
      .sort((a, b) => a.h - b.h);

    if (bestH >= currH) {
      steps.push({
        step: stepCounter++,
        node: current,
        action: '-',
        nextState: bestChild.state,
        cost: current.pathCost,
        depth: current.depth,
        h: currH,
        bestH: bestH,
        resultType: 'LOCAL_OPT',
        isGoal: false,
        isCutoff: true,
        frontierSnapshot: sortedNeighbors,
        frontierCount: sortedNeighbors.length,
        exploredCount: stepCounter - 1,
        parentState: current.parent ? current.parent.state : null
      });
      status = 'LOCAL_OPT';
      break;
    }

    steps.push({
      step: stepCounter++,
      node: current,
      action: bestChild.action,
      nextState: bestChild.state,
      cost: current.pathCost,
      depth: current.depth,
      h: currH,
      bestH: bestH,
      resultType: 'MOVE',
      isGoal: false,
      isCutoff: false,
      frontierSnapshot: sortedNeighbors,
      frontierCount: sortedNeighbors.length,
      exploredCount: stepCounter - 1,
      parentState: current.parent ? current.parent.state : null
    });

    current = bestChild;
  }

  return {
    steps,
    solutionPath: buildSolutionPath(finalNode || current),
    finalNode,
    totalExplored: steps.length,
    status
  };
}

function SIMULATED_ANNEALING(startState, problem, temp0 = 10, alpha = 0.995, maxSteps = 10000) {
  const steps = [];
  let current = new SearchNode([...startState], null, 0, 'START', 0);
  let stepCounter = 1;
  let finalNode = null;
  let status = 'COOLING_STOP';

  for (let iter = 0; iter < maxSteps; iter++) {
    const currH = problem.heuristic(current.state);
    const t = temp0 * Math.pow(alpha, iter);

    if (problem.isGoal(current.state)) {
      steps.push({
        step: stepCounter++,
        node: current,
        action: current.action,
        nextState: null,
        cost: current.pathCost,
        depth: current.depth,
        h: currH,
        temp: Number(t.toFixed(4)),
        deltaE: 0,
        prob: 1,
        resultType: 'SUCCESS',
        isGoal: true,
        isCutoff: false,
        frontierSnapshot: [],
        frontierCount: 0,
        exploredCount: stepCounter - 1,
        parentState: current.parent ? current.parent.state : null
      });
      finalNode = current;
      status = 'FOUND';
      break;
    }

    if (t <= 1e-8) {
      steps.push({
        step: stepCounter++,
        node: current,
        action: '-',
        nextState: null,
        cost: current.pathCost,
        depth: current.depth,
        h: currH,
        temp: 0,
        deltaE: 0,
        prob: 0,
        resultType: 'COOLING_STOP',
        isGoal: false,
        isCutoff: true,
        frontierSnapshot: [],
        frontierCount: 0,
        exploredCount: stepCounter - 1,
        parentState: current.parent ? current.parent.state : null
      });
      status = 'COOLING_STOP';
      break;
    }

    const neighbors = problem.expand(current, 'SA');
    if (!neighbors.length) {
      status = 'FAILURE';
      break;
    }

    const nextNode = neighbors[Math.floor(Math.random() * neighbors.length)];
    const nextH = problem.heuristic(nextNode.state);
    const deltaE = nextH - currH;
    const prob = deltaE <= 0 ? 1 : Math.exp(-deltaE / t);
    const accepted = (deltaE <= 0) || (Math.random() < prob);

    if (accepted) {
      const sampleNeighbors = (stepCounter <= 200)
        ? neighbors.map(n => ({
            state: n.state,
            action: n.action,
            cost: n.pathCost,
            h: problem.heuristic(n.state)
          }))
        : [];

      steps.push({
        step: stepCounter++,
        node: current,
        action: nextNode.action,
        nextState: nextNode.state,
        cost: current.pathCost,
        depth: current.depth,
        h: currH,
        temp: Number(t.toFixed(4)),
        deltaE: deltaE,
        prob: Number(prob.toFixed(3)),
        resultType: deltaE <= 0 ? 'SA_BETTER' : 'SA_PROB',
        isGoal: false,
        isCutoff: false,
        frontierSnapshot: sampleNeighbors,
        frontierCount: neighbors.length,
        exploredCount: stepCounter - 1,
        parentState: current.parent ? current.parent.state : null
      });

      current = nextNode;
    }
  }

  if (!finalNode && status === 'COOLING_STOP' && (steps.length === 0 || steps[steps.length - 1].resultType !== 'COOLING_STOP')) {
    const currH = problem.heuristic(current.state);
    steps.push({
      step: stepCounter++,
      node: current,
      action: '-',
      nextState: null,
      cost: current.pathCost,
      depth: current.depth,
      h: currH,
      temp: 0,
      deltaE: 0,
      prob: 0,
      resultType: 'COOLING_STOP',
      isGoal: false,
      isCutoff: true,
      frontierSnapshot: [],
      frontierCount: 0,
      exploredCount: stepCounter - 1,
      parentState: current.parent ? current.parent.state : null
    });
  }

  return {
    steps,
    solutionPath: buildSolutionPath(finalNode || current),
    finalNode,
    totalExplored: steps.length,
    status
  };
}

function LOCAL_BEAM_SEARCH(startState, problem, k = beamK, maxSteps = 100) {
  const getScore = (state) => problem.beamScore ? problem.beamScore(state) : 0;
  const beamWidth = Math.max(1, k || 2);
  let states = [new SearchNode(startState, null, 0, 'START', 0)];
  const steps = [];
  let finalNode = null;
  let status = 'FAILURE';
  let stepCounter = 1;
  let totalVisited = 1;

  for (let iter = 0; iter < maxSteps; iter++) {
    const beamSnapshots = states.map(n => ({
      state: [...n.state],
      action: n.action,
      cost: n.pathCost,
      h: getScore(n.state)
    }));

    const goalNode = states.find(n => problem.isGoal(n.state));
    if (goalNode) {
      finalNode = goalNode;
      status = 'FOUND';
      steps.push({
        step: stepCounter++,
        beamStep: iter,
        node: goalNode,
        parentState: goalNode.parent ? goalNode.parent.state : null,
        action: goalNode.action,
        cost: goalNode.pathCost,
        depth: goalNode.depth,
        h: getScore(goalNode.state),
        beamStates: beamSnapshots,
        neighborCount: 0,
        selectedStates: [],
        frontierSnapshot: [],
        frontierCount: 0,
        exploredCount: totalVisited,
        isGoal: true,
        resultType: 'SUCCESS'
      });
      break;
    }

    const allNeighbors = [];
    const seen = new Set();
    for (const stNode of states) {
      const children = problem.expand(stNode, 'LBS');
      for (const child of children) {
        const key = problem.stateToKey(child.state);
        if (!seen.has(key)) {
          seen.add(key);
          allNeighbors.push(child);
        }
      }
    }

    if (allNeighbors.length === 0) {
      steps.push({
        step: stepCounter++,
        beamStep: iter,
        node: states[0],
        parentState: states[0].parent ? states[0].parent.state : null,
        action: states[0].action,
        cost: states[0].pathCost,
        depth: states[0].depth,
        h: getScore(states[0].state),
        beamStates: beamSnapshots,
        neighborCount: 0,
        selectedStates: [],
        frontierSnapshot: [],
        frontierCount: 0,
        exploredCount: totalVisited,
        isGoal: false,
        resultType: 'FAILURE'
      });
      break;
    }

    allNeighbors.sort((a, b) => getScore(b.state) - getScore(a.state));
    const selected = allNeighbors.slice(0, beamWidth);
    totalVisited += selected.length;

    const selectedSnapshots = selected.map(n => ({
      state: [...n.state],
      action: n.action,
      cost: n.pathCost,
      h: getScore(n.state)
    }));

    const neighborSnapshots = allNeighbors.slice(0, 30).map(n => ({
      state: [...n.state],
      action: n.action,
      cost: n.pathCost,
      h: getScore(n.state)
    }));

    const repNode = states[0];
    steps.push({
      step: stepCounter++,
      beamStep: iter,
      node: repNode,
      parentState: repNode.parent ? repNode.parent.state : null,
      action: selected[0].action,
      cost: repNode.pathCost,
      depth: repNode.depth,
      h: getScore(repNode.state),
      beamStates: beamSnapshots,
      neighborCount: allNeighbors.length,
      selectedStates: selectedSnapshots,
      frontierSnapshot: neighborSnapshots,
      frontierCount: allNeighbors.length,
      exploredCount: totalVisited,
      isGoal: false,
      resultType: 'BEAM_EXPAND'
    });

    states = selected;
  }

  if (!finalNode && steps.length >= maxSteps) {
    status = 'MAX_STEPS';
  }

  return {
    steps,
    solutionPath: buildSolutionPath(finalNode),
    finalNode,
    totalExplored: totalVisited,
    status
  };
}

function NONDET_SEARCH(startState, problem, maxDepth = nondetLimit, maxSteps = 5000) {
  const isGoal = (state) => {
    if (problem.id === 'vacuum') return state[1] === 'C' && state[2] === 'C';
    return problem.isGoal(state);
  };

  const getActions = (state) => {
    if (problem.id === 'vacuum') {
      const [pos, roomA, roomB] = state;
      const acts = [];
      if (pos === 'A') {
        acts.push('RIGHT');
        if (roomA === 'D') acts.push('SUCK');
      } else {
        acts.push('LEFT');
        if (roomB === 'D') acts.push('SUCK');
      }
      return acts;
    }
    const zero = state.indexOf(0);
    const row = Math.floor(zero / 3);
    const col = zero % 3;
    const acts = [];
    if (row > 0) acts.push('UP');
    if (row < 2) acts.push('DOWN');
    if (col > 0) acts.push('LEFT');
    if (col < 2) acts.push('RIGHT');
    return acts;
  };

  const getResults = (state, action) => {
    if (problem.id === 'vacuum') {
      const [pos, roomA, roomB] = state;
      if (action === 'RIGHT') return [['B', roomA, roomB]];
      if (action === 'LEFT') return [['A', roomA, roomB]];
      if (action === 'SUCK') {
        return pos === 'A'
          ? [['A', 'C', 'D'], ['A', 'C', 'C']]
          : [['B', 'D', 'C'], ['B', 'C', 'C']];
      }
      return [];
    }
    const zero = state.indexOf(0);
    const moves = { UP: -3, DOWN: 3, LEFT: -1, RIGHT: 1 };
    const newPos = zero + moves[action];
    const nextState = [...state];
    nextState[zero] = nextState[newPos];
    nextState[newPos] = 0;
    return [nextState, [...state]];
  };

  const steps = [];
  const depthLimitVal = Math.max(1, maxDepth || 5);
  const visitedStates = new Set();
  let stepCounter = 1;
  let finalNode = null;
  let depthLimitHit = false;
  let stepCapHit = false;

  const pushStep = (payload) => {
    if (steps.length >= maxSteps) {
      stepCapHit = true;
      return false;
    }
    steps.push({
      step: stepCounter++,
      exploredCount: visitedStates.size,
      ...payload
    });
    return true;
  };

  function orSearch(state, pathSet, depth, parentNode, incomingAction) {
    if (stepCapHit || steps.length >= maxSteps) {
      stepCapHit = true;
      return null;
    }
    const key = problem.stateToKey(state);
    visitedStates.add(key);
    const curNode = new SearchNode([...state], parentNode, depth, incomingAction, depth);

    if (isGoal(state)) {
      finalNode = curNode;
      pushStep({
        nodeType: 'OR',
        node: curNode,
        parentState: parentNode ? parentNode.state : null,
        action: '-',
        outcomes: [],
        depth,
        cost: depth,
        resultType: 'GOAL',
        isGoal: true,
        isCutoff: false,
        frontierSnapshot: [],
        frontierCount: 0
      });
      return { type: 'GOAL', node: curNode, state: [...state] };
    }

    if (depth >= depthLimitVal) {
      depthLimitHit = true;
      pushStep({
        nodeType: 'OR',
        node: curNode,
        parentState: parentNode ? parentNode.state : null,
        action: '-',
        outcomes: [],
        depth,
        cost: depth,
        resultType: 'DEPTH_LIMIT',
        isGoal: false,
        isCutoff: true,
        frontierSnapshot: [],
        frontierCount: 0
      });
      return null;
    }

    if (pathSet.has(key)) {
      pushStep({
        nodeType: 'OR',
        node: curNode,
        parentState: parentNode ? parentNode.state : null,
        action: '-',
        outcomes: [],
        depth,
        cost: depth,
        resultType: 'CYCLE',
        isGoal: false,
        isCutoff: false,
        frontierSnapshot: [],
        frontierCount: 0
      });
      return null;
    }

    const nextPath = new Set(pathSet);
    nextPath.add(key);

    for (const action of getActions(state)) {
      if (stepCapHit) return null;
      const outcomes = getResults(state, action);
      const outcomeSnaps = outcomes.map((st) => ({
        state: [...st],
        action,
        cost: depth + 1
      }));

      pushStep({
        nodeType: 'OR',
        node: curNode,
        parentState: parentNode ? parentNode.state : null,
        action,
        outcomes,
        depth,
        cost: depth,
        resultType: 'TRY_ACTION',
        isGoal: false,
        isCutoff: false,
        frontierSnapshot: outcomeSnaps,
        frontierCount: outcomeSnaps.length
      });

      const plan = andSearch(outcomes, nextPath, depth + 1, curNode, action, state);
      if (plan !== null) {
        return { type: 'ACTION', action, node: curNode, state: [...state], branches: plan };
      }
    }

    return null;
  }

  function andSearch(outcomes, pathSet, depth, parentNode, action, anchorState) {
    if (stepCapHit || steps.length >= maxSteps) {
      stepCapHit = true;
      return null;
    }
    const anchorNode = new SearchNode([...anchorState], parentNode, depth, action, depth);
    const outcomeSnaps = outcomes.map((st) => ({
      state: [...st],
      action,
      cost: depth
    }));

    pushStep({
      nodeType: 'AND',
      node: anchorNode,
      parentState: parentNode ? parentNode.state : null,
      action,
      outcomes,
      depth,
      cost: depth,
      resultType: 'AND_CHECK',
      isGoal: false,
      isCutoff: false,
      frontierSnapshot: outcomeSnaps,
      frontierCount: outcomeSnaps.length
    });

    const plans = [];
    for (const outState of outcomes) {
      if (stepCapHit) return null;
      const subPlan = orSearch(outState, pathSet, depth + 1, anchorNode, action);
      if (subPlan === null) {
        pushStep({
          nodeType: 'AND',
          node: anchorNode,
          parentState: parentNode ? parentNode.state : null,
          action,
          nextState: [...outState],
          outcomes: [outState],
          depth,
          cost: depth,
          resultType: 'OUTCOME_FAILED',
          isGoal: false,
          isCutoff: false,
          frontierSnapshot: [],
          frontierCount: 0
        });
        return null;
      }
      plans.push({ state: [...outState], plan: subPlan });
    }

    return plans;
  }

  const solution = orSearch(startState, new Set(), 0, null, 'START');

  let solPath = null;
  if (solution !== null) {
    solPath = [];
    const walkPlan = (node, pState) => {
      if (!node) return;
      if (node.type === 'GOAL') {
        solPath.push({ state: node.state, action: 'GOAL', cost: solPath.length, depth: solPath.length, parentState: pState });
        return;
      }
      solPath.push({ state: node.state, action: node.action, cost: solPath.length, depth: solPath.length, parentState: pState });
      for (const br of node.branches) {
        walkPlan(br.plan, node.state);
      }
    };
    walkPlan(solution, null);
  }

  let status = 'NO_FINITE_PLAN';
  if (solution !== null) status = 'FOUND';
  else if (stepCapHit) status = 'MAX_STEPS';
  else if (depthLimitHit) status = 'NO_FINITE_PLAN';

  return {
    steps,
    solutionPath: solPath,
    finalNode: solution !== null ? finalNode : null,
    totalExplored: visitedStates.size,
    conditionalPlan: solution,
    status
  };
}

function BELIEF_SEARCH(startState, problem, maxDepth = 15, beliefMode = 'UNOBS', maxSteps = 5000) {
  const isVac = (problem.id === 'vacuum');
  const actions = isVac ? ['SUCK', 'LEFT', 'RIGHT'] : ['UP', 'DOWN', 'LEFT', 'RIGHT'];
  const stateCode = (s) => isVac ? `${s[0]}${s[1]}${s[2]}` : problem.stateToKey(s);

  const transition = (s, action) => {
    if (isVac) {
      let [pos, a, b] = s;
      if (action === 'SUCK') {
        if (pos === 'A') a = 'C';
        else b = 'C';
      } else if (action === 'LEFT') {
        pos = 'A';
      } else if (action === 'RIGHT') {
        pos = 'B';
      }
      return [pos, a, b];
    }
    const zero = s.indexOf(0);
    const r = Math.floor(zero / 3);
    const c = zero % 3;
    let nr = r;
    let nc = c;
    if (action === 'UP' && r > 0) nr--;
    else if (action === 'DOWN' && r < 2) nr++;
    else if (action === 'LEFT' && c > 0) nc--;
    else if (action === 'RIGHT' && c < 2) nc++;
    if (nr === r && nc === c) return [...s];
    const next = [...s];
    const newIdx = nr * 3 + nc;
    next[zero] = next[newIdx];
    next[newIdx] = 0;
    return next;
  };

  const normalizeBelief = (arr) => {
    const map = new Map();
    for (const s of arr) {
      map.set(stateCode(s), [...s]);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(e => e[1]);
  };

  const beliefKey = (belief) => belief.map(stateCode).join('|');
  const formatBelief = (belief) => `[${belief.map(s => isVac ? stateCode(s) : problem.formatState(s)).join(', ')}]`;
  const isGoalBelief = (belief) => isVac
    ? belief.every(s => s[1] === 'C' && s[2] === 'C')
    : belief.every(s => problem.isGoal(s));

  let initList = [startState];
  if (isVac && beliefMode === 'PARTIAL') {
    const [pos, rA, rB] = startState;
    if (pos === 'A' && rA === 'D' && rB === 'D') {
      initList = [['A', 'D', 'D'], ['A', 'D', 'C'], ['B', 'C', 'D'], ['B', 'D', 'D']];
    } else if (pos === 'A') {
      initList = [['A', rA, 'C'], ['A', rA, 'D']];
    } else {
      initList = [['B', 'C', rB], ['B', 'D', rB]];
    }
  } else if (isVac && startState[0] === 'A' && startState[1] === 'D' && startState[2] === 'D') {
    initList = [];
    for (const pos of ['A', 'B']) {
      for (const a of ['C', 'D']) {
        for (const b of ['C', 'D']) {
          initList.push([pos, a, b]);
        }
      }
    }
  }
  const initBelief = normalizeBelief(initList);
  const rootNode = new SearchNode([...initBelief[0]], null, 0, 'START', 0);
  rootNode.belief = initBelief;
  rootNode.beliefLabel = formatBelief(initBelief);

  const frontier = [{ belief: initBelief, key: beliefKey(initBelief), node: rootNode, depth: 0 }];
  const explored = new Set();
  const steps = [];
  let stepCounter = 1;
  let finalNode = null;
  let depthLimitHit = false;
  let stepCapHit = false;
  const depthCap = Math.max(1, maxDepth || 15);

  while (frontier.length > 0) {
    if (steps.length >= maxSteps) {
      stepCapHit = true;
      break;
    }

    const curr = frontier.pop();
    if (explored.has(curr.key)) continue;

    if (isGoalBelief(curr.belief)) {
      finalNode = curr.node;
      const snap = frontier.slice(-30).map(item => ({
        state: [...item.belief[0]],
        beliefLabel: formatBelief(item.belief),
        action: item.node.action,
        cost: item.depth
      }));
      steps.push({
        step: stepCounter++,
        node: curr.node,
        parentState: curr.node.parent ? curr.node.parent.state : null,
        action: curr.node.action,
        cost: curr.depth,
        depth: curr.depth,
        belief: curr.belief,
        beliefLabel: formatBelief(curr.belief),
        generated: [],
        frontierSnapshot: snap,
        frontierCount: frontier.length,
        exploredCount: explored.size,
        isGoal: true,
        isCutoff: false,
        resultType: 'SUCCESS'
      });
      break;
    }

    explored.add(curr.key);
    const generated = [];

    for (const action of actions) {
      const nextBelief = normalizeBelief(curr.belief.map(s => transition(s, action)));
      const childKey = beliefKey(nextBelief);
      generated.push({
        action,
        belief: nextBelief,
        beliefLabel: formatBelief(nextBelief),
        key: childKey
      });
    }

    let cutoffHere = false;
    for (const g of generated) {
      if (explored.has(g.key)) continue;
      if (frontier.some(f => f.key === g.key)) continue;
      if (curr.depth < depthCap) {
        const childNode = new SearchNode([...g.belief[0]], curr.node, curr.depth + 1, g.action, curr.depth + 1);
        childNode.belief = g.belief;
        childNode.beliefLabel = g.beliefLabel;
        frontier.push({ belief: g.belief, key: g.key, node: childNode, depth: curr.depth + 1 });
      } else {
        depthLimitHit = true;
        cutoffHere = true;
      }
    }

    const snap = frontier.slice(-30).map(item => ({
      state: [...item.belief[0]],
      beliefLabel: formatBelief(item.belief),
      action: item.node.action,
      cost: item.depth
    }));

    steps.push({
      step: stepCounter++,
      node: curr.node,
      parentState: curr.node.parent ? curr.node.parent.state : null,
      action: curr.node.action,
      cost: curr.depth,
      depth: curr.depth,
      belief: curr.belief,
      beliefLabel: formatBelief(curr.belief),
      generated,
      frontierSnapshot: snap,
      frontierCount: frontier.length,
      exploredCount: explored.size,
      isGoal: false,
      isCutoff: cutoffHere,
      resultType: cutoffHere ? 'CUTOFF' : 'EXPAND'
    });
  }

  let solPath = null;
  if (finalNode) {
    solPath = [];
    let c = finalNode;
    while (c) {
      solPath.push({
        state: [...c.state],
        beliefLabel: c.beliefLabel,
        action: c.action,
        cost: c.pathCost,
        depth: c.depth,
        parentState: c.parent ? [...c.parent.state] : null
      });
      c = c.parent;
    }
    solPath.reverse();
  }

  let status = 'FAILURE';
  if (finalNode) status = 'FOUND';
  else if (stepCapHit) status = 'MAX_STEPS';
  else if (depthLimitHit) status = 'CUTOFF';

  return {
    steps,
    solutionPath: solPath,
    finalNode,
    totalExplored: explored.size,
    status
  };
}

function UNOBS_SEARCH(startState, problem, maxDepth = unobsLimit, maxSteps = 5000) {
  return BELIEF_SEARCH(startState, problem, maxDepth, 'UNOBS', maxSteps);
}

function PARTIAL_SEARCH(startState, problem, maxDepth = partialLimit, maxSteps = 5000) {
  return BELIEF_SEARCH(startState, problem, maxDepth, 'PARTIAL', maxSteps);
}

function runSearch(algo, startState, problem, limit = dlsLimit) {
  if (algo === 'DLS') {
    return DLS(startState, problem, limit);
  }
  if (algo === 'IDS') {
    return IDS(startState, problem, 30);
  }
  if (algo === 'GBFS') {
    return GBFS(startState, problem);
  }
  if (algo === 'ASTAR') {
    return ASTAR(startState, problem);
  }
  if (algo === 'RBFS') {
    return RBFS(startState, problem);
  }
  if (algo === 'HC') {
    return HILL_CLIMBING(startState, problem);
  }
  if (algo === 'SA') {
    return SIMULATED_ANNEALING(startState, problem);
  }
  if (algo === 'LBS') {
    return LOCAL_BEAM_SEARCH(startState, problem, beamK);
  }
  if (algo === 'NONDET') {
    return NONDET_SEARCH(startState, problem, nondetLimit);
  }
  if (algo === 'UNOBS') {
    return UNOBS_SEARCH(startState, problem, unobsLimit);
  }
  if (algo === 'PARTIAL') {
    return PARTIAL_SEARCH(startState, problem, partialLimit);
  }

  const MAX_SPACE_SAFETY = 200000;
  const steps = [];
  let finalNode = null;

  if (algo === 'UCS') {
    const initialNode = new SearchNode([...startState], null, 0, 'START', 0);
    const heap = new MinHeap();
    heap.push(initialNode);
    const explored = new Set();
    const bestCost = new Map();
    bestCost.set(problem.stateToKey(startState), 0);
    let stepCounter = 1;

    while (heap.size() > 0 && steps.length < MAX_SPACE_SAFETY) {
      const currentNode = heap.pop();
      const currKey = problem.stateToKey(currentNode.state);

      if (currentNode.pathCost !== bestCost.get(currKey)) {
        continue;
      }

      const goalReached = problem.isGoal(currentNode.state);
      const fCount = heap.size();

      const sampleFrontier = (stepCounter <= 200 || goalReached)
        ? heap.toSortedArray().slice(0, 30).map(n => ({ state: n.state, action: n.action, cost: n.pathCost }))
        : [];

      steps.push({
        step: stepCounter,
        node: currentNode,
        action: currentNode.action,
        cost: currentNode.pathCost,
        depth: currentNode.depth,
        isGoal: goalReached,
        isCutoff: false,
        frontierSnapshot: sampleFrontier,
        frontierCount: fCount,
        exploredCount: explored.size,
        parentState: currentNode.parent ? currentNode.parent.state : null
      });

      if (goalReached) {
        finalNode = currentNode;
        break;
      }

      explored.add(currKey);

      const children = problem.expand(currentNode, 'UCS');
      for (const child of children) {
        const childKey = problem.stateToKey(child.state);
        const newCost = child.pathCost;

        if (!explored.has(childKey)) {
          if (!bestCost.has(childKey) || newCost < bestCost.get(childKey)) {
            bestCost.set(childKey, newCost);
            heap.push(child);
          }
        }
      }

      stepCounter++;
    }

    return {
      steps,
      solutionPath: buildSolutionPath(finalNode),
      finalNode,
      totalExplored: explored.size,
      status: finalNode ? 'FOUND' : 'FAILURE'
    };
  }

  const initialNode = new SearchNode([...startState], null, 0, 'START', 0);
  let frontier = [initialNode];
  let head = 0;
  const explored = new Set();
  const frontierSet = new Set([problem.stateToKey(startState)]);
  let stepCounter = 1;

  while (head < frontier.length && steps.length < MAX_SPACE_SAFETY) {
    const currentNode = (algo === 'BFS') ? frontier[head++] : frontier.pop();
    const currKey = problem.stateToKey(currentNode.state);
    frontierSet.delete(currKey);

    if (algo === 'BFS' && head > 2000) {
      frontier = frontier.slice(head);
      head = 0;
    }

    const goalReached = problem.isGoal(currentNode.state);
    const fCount = frontier.length - head;

    const sampleFrontier = (stepCounter <= 200 || goalReached)
      ? (algo === 'BFS' 
          ? frontier.slice(head, head + 30).map(n => ({ state: n.state, action: n.action, cost: n.pathCost }))
          : frontier.slice(-30).map(n => ({ state: n.state, action: n.action, cost: n.pathCost })))
      : [];

    steps.push({
      step: stepCounter,
      node: currentNode,
      action: currentNode.action,
      cost: currentNode.pathCost,
      depth: currentNode.depth,
      isGoal: goalReached,
      isCutoff: false,
      frontierSnapshot: sampleFrontier,
      frontierCount: fCount,
      exploredCount: explored.size,
      parentState: currentNode.parent ? currentNode.parent.state : null
    });

    if (goalReached) {
      finalNode = currentNode;
      break;
    }

    explored.add(currKey);

    const children = problem.expand(currentNode, algo);
    const orderedChildren = (algo === 'DFS') ? [...children].reverse() : children;

    for (const child of orderedChildren) {
      const childKey = problem.stateToKey(child.state);
      if (!explored.has(childKey) && !frontierSet.has(childKey)) {
        frontier.push(child);
        frontierSet.add(childKey);
      }
    }

    stepCounter++;
  }

  return {
    steps,
    solutionPath: buildSolutionPath(finalNode),
    finalNode,
    totalExplored: explored.size,
    status: finalNode ? 'FOUND' : 'FAILURE'
  };
}

if (typeof window !== 'undefined') {
  window.DLS = DLS;
  window.IDS = IDS;
  window.GBFS = GBFS;
  window.ASTAR = ASTAR;
  window.RBFS = RBFS;
  window.HILL_CLIMBING = HILL_CLIMBING;
  window.SIMULATED_ANNEALING = SIMULATED_ANNEALING;
  window.LOCAL_BEAM_SEARCH = LOCAL_BEAM_SEARCH;
  window.NONDET_SEARCH = NONDET_SEARCH;
  window.UNOBS_SEARCH = UNOBS_SEARCH;
  window.PARTIAL_SEARCH = PARTIAL_SEARCH;
  window.onBeamKChange = onBeamKChange;
  window.onNondetLimitChange = onNondetLimitChange;
  window.onUnobsLimitChange = onUnobsLimitChange;
  window.onPartialLimitChange = onPartialLimitChange;
  window.runSearch = runSearch;
}

function renderBeliefVisual(belief, problem, container) {
  if (problem.id !== 'vacuum') {
    problem.renderVisual(belief[0], container, null, null);
    return;
  }
  container.innerHTML = '';
  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid; grid-template-columns:repeat(auto-fit,minmax(88px,1fr)); gap:6px; width:100%;';
  belief.forEach((st) => {
    const [pos, a, b] = st;
    const isGoalState = (a === 'C' && b === 'C');
    const card = document.createElement('div');
    card.style.cssText = `padding:6px 8px; border-radius:6px; border:1px solid ${isGoalState ? '#10b981' : '#cbd5e1'}; background:${isGoalState ? '#ecfdf5' : '#f8fafc'}; font-family:monospace; font-size:0.78rem; text-align:center;`;
    card.innerHTML = `
      <div style="font-weight:700; color:${isGoalState ? '#059669' : '#1e293b'};">${pos}${a}${b}</div>
      <div style="font-size:0.68rem; color:#64748b;">A:${a}${pos === 'A' ? '🤖' : ''} B:${b}${pos === 'B' ? '🤖' : ''}</div>
    `;
    grid.appendChild(card);
  });
  container.appendChild(grid);
}

function applyStep(index) {
  if (index < 0 || index >= traceSteps.length) return;
  currentStepIndex = index;
  const s = traceSteps[index];
  const problem = getCurrentProblem();

  const container = document.getElementById('visualContainer');
  if ((currentAlgorithm === 'UNOBS' || currentAlgorithm === 'PARTIAL') && s.belief) {
    renderBeliefVisual(s.belief, problem, container);
    document.getElementById('stateTupleText').textContent = `${s.belief.length} states: ${s.beliefLabel}`;
  } else {
    problem.renderVisual(s.node.state, container, s.action, s.parentState);
    document.getElementById('stateTupleText').textContent = problem.formatState(s.node.state);
  }
  document.getElementById('nodeCostText').textContent = s.cost;
  document.getElementById('nodeDepthText').textContent = (s.depth !== undefined) ? s.depth : s.cost;
  document.getElementById('nodeActionText').textContent = s.action;
  const hEl = document.getElementById('nodeHeuristicText');
  if (hEl) {
    hEl.textContent = (s.h !== undefined) ? s.h : (problem.heuristic ? problem.heuristic(s.node.state) : '-');
  }
  const fEl = document.getElementById('nodeFText');
  if (fEl) {
    fEl.textContent = (s.f !== undefined) ? s.f : (s.cost + (problem.heuristic ? problem.heuristic(s.node.state) : 0));
  }
  const fLimEl = document.getElementById('nodeFLimitText');
  if (fLimEl) {
    fLimEl.textContent = (s.fLimit === Infinity || s.fLimit === undefined) ? '∞' : s.fLimit;
  }
  const tempEl = document.getElementById('nodeTempText');
  if (tempEl) {
    tempEl.textContent = (s.temp !== undefined) ? s.temp : '-';
  }

  const fCount = s.frontierCount !== undefined ? s.frontierCount : s.frontierSnapshot.length;
  renderFrontierList(s.frontierSnapshot, fCount, currentAlgorithm, problem);

  renderEndpoint(solutionPath, s.isGoal, s.step, problem);

  document.getElementById('stepProgressIndicator').textContent = `${s.step} / ${traceSteps.length}`;

  document.querySelectorAll('#traceTableBody tr').forEach(r => r.classList.remove('active-row'));
  const activeRow = document.getElementById(`trace-step-${index}`);
  if (activeRow) {
    activeRow.classList.add('active-row');
    activeRow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  document.getElementById('btnPrev').disabled = (index === 0);
  document.getElementById('btnNext').disabled = (index === traceSteps.length - 1);
}

function renderFrontierList(frontierSnapshot, totalCount, algo, problem) {
  const listEl = document.getElementById('frontierList');
  const countBadge = document.getElementById('frontierCountBadge');

  const actualCount = (totalCount !== undefined) ? totalCount : frontierSnapshot.length;
  countBadge.textContent = `${actualCount} nodes`;
  listEl.innerHTML = '';

  if (actualCount === 0 || frontierSnapshot.length === 0) {
    const emptyText = (algo === 'LBS') ? 'Không còn neighbor states (0 node)' : 'Frontier rỗng (0 node)';
    listEl.innerHTML = `<div style="color: var(--text-light); text-align: center; padding: 2rem 0; font-size: 0.8rem;">${emptyText}</div>`;
    return;
  }

  frontierSnapshot.forEach((item, idx) => {
    const row = document.createElement('div');
    const isNext = (algo === 'BFS' && idx === 0) ||
                   ((algo === 'DFS' || algo === 'DLS' || algo === 'IDS' || algo === 'UNOBS' || algo === 'PARTIAL') && idx === frontierSnapshot.length - 1) ||
                   ((algo === 'UCS' || algo === 'GBFS' || algo === 'ASTAR' || algo === 'RBFS' || algo === 'HC' || algo === 'NONDET') && idx === 0) ||
                   (algo === 'LBS' && idx < beamK);
    row.className = `list-item ${isNext ? 'highlight-next' : ''}`;

    let metricTag = `g=${item.cost}`;
    if (algo === 'NONDET' || algo === 'UNOBS' || algo === 'PARTIAL') {
      metricTag = `depth=${item.cost}`;
    } else if ((algo === 'GBFS' || algo === 'HC' || algo === 'SA' || algo === 'LBS') && item.h !== undefined) {
      metricTag = `h=${item.h}`;
    } else if ((algo === 'ASTAR' || algo === 'RBFS') && item.f !== undefined) {
      metricTag = `f=${item.f}, g=${item.cost}, h=${item.h}`;
    }

    const displayLabel = item.beliefLabel || problem.formatState(item.state);
    const nextBadgeText = (algo === 'LBS') ? 'K-NS' : ((algo === 'NONDET') ? 'Outcome' : 'Kế tiếp');
    row.innerHTML = `
      <div>
        <span class="list-idx">#${idx + 1}</span>
        <span class="list-state">${displayLabel}</span>
      </div>
      <div style="display: flex; align-items: center; gap: 0.35rem;">
        <span class="list-action-tag">${item.action} (${metricTag})</span>
        ${isNext ? `<span style="font-size: 0.65rem; background: #2563eb; color: #fff; padding: 1px 4px; border-radius: 3px; font-weight: bold;">${nextBadgeText}</span>` : ''}
      </div>
    `;

    row.onclick = () => {
      const container = document.getElementById('visualContainer');
      problem.renderVisual(item.state, container, item.action, null);
      document.getElementById('stateTupleText').textContent = problem.formatState(item.state);
      document.getElementById('nodeCostText').textContent = item.cost;
      document.getElementById('nodeActionText').textContent = item.action;
    };

    listEl.appendChild(row);
  });

  if (actualCount > frontierSnapshot.length) {
    const moreNotice = document.createElement('div');
    moreNotice.style.cssText = 'color: #64748b; font-size: 0.72rem; text-align: center; padding: 6px; font-style: italic;';
    moreNotice.textContent = (algo === 'LBS')
      ? `... còn ${actualCount - frontierSnapshot.length} neighbor states nữa ...`
      : `... còn ${actualCount - frontierSnapshot.length} nodes nữa trong frontier ...`;
    listEl.appendChild(moreNotice);
  }
}

function renderEndpoint(solPath, isGoalCurrent, currentStep, problem) {
  const statusEl = document.getElementById('endpointStatus');
  const pathListEl = document.getElementById('solutionPathList');
  const pathCountBadge = document.getElementById('solutionCountBadge');

  if (isGoalCurrent) {
    statusEl.className = 'endpoint-status status-found';
    statusEl.style.background = '';
    statusEl.style.color = '';
    statusEl.style.borderColor = '';
    const limitSuffix = (currentAlgorithm === 'IDS' && foundDepthLimit !== null) ? ` (Limit=${foundDepthLimit})` : '';
    statusEl.innerHTML = `<span>✓ ĐÃ TÌM THẤY ĐÍCH (TRUE)!</span> <span>Step ${currentStep}${limitSuffix}</span>`;
  } else if (currentStepIndex === traceSteps.length - 1 && traceSteps.length > 0 && searchStatus !== 'FOUND') {
    if (searchStatus === 'CUTOFF') {
      statusEl.className = 'endpoint-status';
      statusEl.style.background = '#fffbeb';
      statusEl.style.color = '#d97706';
      statusEl.style.borderColor = '#fde68a';
      statusEl.innerHTML = `<span>✂ CUTOFF (Đạt giới hạn độ sâu L=${dlsLimit})</span> <span>Duyệt ${traceSteps.length} nodes</span>`;
    } else if (searchStatus === 'LOCAL_OPT') {
      statusEl.className = 'endpoint-status';
      statusEl.style.background = '#fffbeb';
      statusEl.style.color = '#d97706';
      statusEl.style.borderColor = '#fde68a';
      statusEl.innerHTML = `<span>⛰ CỰC TRỊ ĐỊA PHƯƠNG (Goal: False)</span> <span>Dừng tại Step ${currentStep}</span>`;
    } else if (searchStatus === 'COOLING_STOP') {
      statusEl.className = 'endpoint-status';
      statusEl.style.background = '#fffbeb';
      statusEl.style.color = '#d97706';
      statusEl.style.borderColor = '#fde68a';
      statusEl.innerHTML = `<span>❄ NHIỆT ĐỘ T ≈ 0 (Goal: False)</span> <span>Dừng tại Step ${currentStep}</span>`;
    } else if (searchStatus === 'MAX_STEPS') {
      statusEl.className = 'endpoint-status';
      statusEl.style.background = '#fffbeb';
      statusEl.style.color = '#d97706';
      statusEl.style.borderColor = '#fde68a';
      statusEl.innerHTML = `<span>⏱ ĐẠT GIỚI HẠN BƯỚC (MAX STEPS)</span> <span>Dừng tại Step ${currentStep}</span>`;
    } else if (searchStatus === 'NO_FINITE_PLAN') {
      statusEl.className = 'endpoint-status';
      statusEl.style.background = '#fef2f2';
      statusEl.style.color = '#dc2626';
      statusEl.style.borderColor = '#fecaca';
      statusEl.innerHTML = `<span>✕ KHÔNG CÓ KẾ HOẠCH HỮU HẠN (Limit=${nondetLimit})</span> <span>Dừng tại Step ${currentStep}</span>`;
    } else {
      statusEl.className = 'endpoint-status';
      statusEl.style.background = '#fef2f2';
      statusEl.style.color = '#dc2626';
      statusEl.style.borderColor = '#fecaca';
      statusEl.innerHTML = `<span>✕ KHÔNG TÌM THẤY ĐÍCH (FAILURE)</span> <span>Duyệt ${traceSteps.length} nodes</span>`;
    }
  } else {
    statusEl.className = 'endpoint-status status-searching';
    statusEl.style.background = '';
    statusEl.style.color = '';
    statusEl.style.borderColor = '';
    statusEl.innerHTML = `<span>⏳ Đang duyệt tìm kiếm...</span> <span>Step ${currentStep}</span>`;
  }

  pathListEl.innerHTML = '';

  if (!solPath || solPath.length === 0) {
    pathCountBadge.textContent = '0 bước';
    const emptyMsg = (!solPath && traceSteps.length > 0)
      ? (searchStatus === 'CUTOFF'
          ? `Chưa tìm thấy đích trong độ sâu ${dlsLimit} (CUTOFF)`
          : (searchStatus === 'NO_FINITE_PLAN'
              ? 'No guaranteed finite plan found (Cycle / Depth limit)'
              : 'Không có đường đi đến đích'))
      : 'Đang tìm đường đi...';
    pathListEl.innerHTML = `<div style="color: var(--text-light); text-align: center; padding: 2rem 0; font-size: 0.8rem;">${emptyMsg}</div>`;
    return;
  }

  pathCountBadge.textContent = `${solPath.length} steps (${solPath.length - 1} di chuyển, Chi phí: ${solPath[solPath.length - 1].cost})`;

  solPath.forEach((p, idx) => {
    const item = document.createElement('div');
    item.className = 'path-step-item';
    const isGoalStep = (searchStatus === 'FOUND' && idx === solPath.length - 1);

    item.innerHTML = `
      <div>
        <span class="path-step-num">Step ${idx + 1}:</span>
        <span style="font-family: monospace;">${p.beliefLabel || problem.formatState(p.state)}</span>
      </div>
      <div style="display: flex; gap: 0.35rem; align-items: center;">
        <span style="font-size: 0.72rem; color: var(--text-muted);">Cost: <strong>${p.cost}</strong></span>
        <span class="list-action-tag" style="${isGoalStep ? 'background:#ecfdf5; color:#059669; font-weight:bold;' : ''}">
          ${p.action}
        </span>
      </div>
    `;

    item.onclick = () => {
      pausePlayback();
      const container = document.getElementById('visualContainer');
      problem.renderVisual(p.state, container, p.action, p.parentState);
      document.getElementById('stateTupleText').textContent = problem.formatState(p.state);
      document.getElementById('nodeCostText').textContent = p.cost;
      document.getElementById('nodeDepthText').textContent = (p.depth !== undefined) ? p.depth : p.cost;
      document.getElementById('nodeActionText').textContent = p.action;
    };

    pathListEl.appendChild(item);
  });
}

function formatRbfsVal(v) {
  if (v === Infinity || v === undefined || v === null) return '∞';
  return v;
}

function renderTraceTable(steps, problem) {
  const thead = document.getElementById('traceTableHead');
  const tbody = document.getElementById('traceTableBody');
  const isDLS = (currentAlgorithm === 'DLS');
  const isIDS = (currentAlgorithm === 'IDS');
  const isGBFS = (currentAlgorithm === 'GBFS');
  const isASTAR = (currentAlgorithm === 'ASTAR');
  const isRBFS = (currentAlgorithm === 'RBFS');
  const isHC = (currentAlgorithm === 'HC');
  const isSA = (currentAlgorithm === 'SA');
  const isLBS = (currentAlgorithm === 'LBS');
  const isNONDET = (currentAlgorithm === 'NONDET');
  const isUNOBS = (currentAlgorithm === 'UNOBS' || currentAlgorithm === 'PARTIAL');
  const beliefDepthLimit = (currentAlgorithm === 'PARTIAL') ? partialLimit : unobsLimit;
  const isRecursive = isDLS || isIDS;

  if (thead) {
    if (isUNOBS) {
      thead.innerHTML = `<tr>
          <th style="width: 55px;">Step</th>
          <th style="width: 60px;">Depth</th>
          <th>Node (Belief State)</th>
          <th>Generated Nodes</th>
          <th style="width: 95px;">Frontier</th>
          <th style="width: 85px;">Explored</th>
          <th style="width: 130px;">Kết quả</th>
        </tr>`;
    } else if (isNONDET) {
      thead.innerHTML = `<tr>
          <th style="width: 55px;">Step</th>
          <th style="width: 95px;">Node Type</th>
          <th style="width: 65px;">Depth</th>
          <th>State</th>
          <th style="width: 95px;">Action</th>
          <th>Outcomes / Target</th>
          <th style="width: 175px;">Results</th>
        </tr>`;
    } else if (isLBS) {
      thead.innerHTML = `<tr>
          <th style="width: 55px;">Step</th>
          <th>Beam hiện tại (K=${beamK})</th>
          <th style="width: 95px;">Neighbors</th>
          <th>K-NS được chọn (Top K)</th>
          <th style="width: 155px;">Results</th>
        </tr>`;
    } else if (isHC) {
      thead.innerHTML = `<tr>
          <th style="width: 60px;">Step</th>
          <th>Current State</th>
          <th style="width: 75px;">h(n)</th>
          <th style="width: 100px;">Best Action</th>
          <th>Next State</th>
          <th style="width: 85px;">Best h</th>
          <th style="width: 170px;">Results</th>
        </tr>`;
    } else if (isSA) {
      thead.innerHTML = `<tr>
          <th style="width: 55px;">Step</th>
          <th>Current State</th>
          <th style="width: 65px;">h(n)</th>
          <th style="width: 85px;">Action</th>
          <th>Next State</th>
          <th style="width: 75px;">T</th>
          <th style="width: 65px;">ΔE</th>
          <th style="width: 65px;">P</th>
          <th style="width: 155px;">Results</th>
        </tr>`;
    } else if (isRBFS) {
      thead.innerHTML = `<tr>
          <th style="width: 55px;">Step</th>
          <th>Current State</th>
          <th style="width: 65px;">Depth</th>
          <th style="width: 90px;">Best Action</th>
          <th>Best Next State</th>
          <th style="width: 75px;">Best f</th>
          <th style="width: 75px;">Alt f</th>
          <th style="width: 75px;">F-limit</th>
          <th style="width: 150px;">Results</th>
        </tr>`;
    } else if (isIDS) {
      thead.innerHTML = `<tr>
          <th style="width: 60px;">Step</th>
          <th style="width: 70px;">Limit</th>
          <th>State</th>
          <th style="width: 75px;">Depth</th>
          <th style="width: 95px;">Action</th>
          <th>Next State</th>
          <th style="width: 170px;">Results</th>
        </tr>`;
    } else if (isDLS) {
      thead.innerHTML = `<tr>
          <th style="width: 60px;">Step</th>
          <th>State</th>
          <th style="width: 75px;">Depth</th>
          <th style="width: 95px;">Action</th>
          <th>Next State</th>
          <th style="width: 170px;">Results</th>
        </tr>`;
    } else if (isASTAR) {
      thead.innerHTML = `<tr>
          <th style="width: 60px;">Step</th>
          <th>Node đang xét (State)</th>
          <th style="width: 100px;">Hành động</th>
          <th style="width: 175px;" title="f(n) = g(n) + h(n)">f(n) = g + h</th>
          <th>Frontier</th>
          <th style="width: 100px;">Explored</th>
          <th style="width: 120px;">Kiểm tra Đích</th>
        </tr>`;
    } else if (isGBFS) {
      thead.innerHTML = `<tr>
          <th style="width: 60px;">Step</th>
          <th>Node đang xét (State)</th>
          <th style="width: 100px;">Hành động</th>
          <th style="width: 120px;" title="Giá trị hàm đánh giá heuristic h(n)">Heuristic h(n)</th>
          <th>Frontier</th>
          <th style="width: 100px;">Explored</th>
          <th style="width: 120px;">Kiểm tra Đích</th>
        </tr>`;
    } else {
      thead.innerHTML = `<tr>
          <th style="width: 60px;">Step</th>
          <th>Node đang xét (State)</th>
          <th style="width: 100px;">Hành động</th>
          <th style="width: 120px;" title="Tổng chi phí đường đi tích lũy từ Start đến Node này">Tổng chi phí g(n)</th>
          <th>Frontier</th>
          <th style="width: 100px;">Explored</th>
          <th style="width: 120px;">Kiểm tra Đích</th>
        </tr>`;
    }
  }

  tbody.innerHTML = '';

  const fragment = document.createDocumentFragment();
  const MAX_RENDER_ROWS = 600;
  const isLarge = steps.length > MAX_RENDER_ROWS;
  const headCount = 400;
  const tailCount = 200;

  const createRow = (s, idx) => {
    const tr = document.createElement('tr');
    tr.id = `trace-step-${idx}`;
    if (s.isGoal) tr.classList.add('goal-row');

    if (isUNOBS) {
      const genHtml = (s.generated && s.generated.length > 0)
        ? s.generated.map(g => `<div><span class="list-action-tag">${g.action}</span> <span style="font-family:monospace;">${g.beliefLabel}</span></div>`).join('')
        : '<span style="color: #94a3b8;">—</span>';
      const fBrief = s.frontierCount > 0 ? `[${s.frontierCount} sets]` : '[]';
      let resHtml = '<span style="color: #2563eb; font-weight: 700;">Đang duyệt</span>';
      if (s.isGoal) resHtml = '<span style="color: #059669; font-weight: 800;">✓ GOAL FOUND!</span>';
      else if (s.isCutoff) resHtml = `<span style="color: #d97706; font-weight: 700;">✂ Depth (${beliefDepthLimit})</span>`;
      tr.innerHTML = `
        <td><strong>${s.step}</strong></td>
        <td><strong>${s.depth}</strong></td>
        <td style="text-align:left; font-family:monospace; font-size:0.78rem; color:var(--primary); font-weight:600;">${s.beliefLabel}</td>
        <td style="text-align:left; font-size:0.76rem;">${genHtml}</td>
        <td>${fBrief}</td>
        <td>${s.exploredCount} sets</td>
        <td>${resHtml}</td>
      `;
    } else if (isNONDET) {
      const typeBadge = s.nodeType === 'AND'
        ? '<span style="background:#f3e8ff; color:#7c3aed; padding:2px 6px; border-radius:4px; font-weight:700; font-size:0.75rem;">AND-SEARCH</span>'
        : '<span style="background:#eff6ff; color:#2563eb; padding:2px 6px; border-radius:4px; font-weight:700; font-size:0.75rem;">OR-SEARCH</span>';
      const actionHtml = (s.action && s.action !== '-')
        ? `<span class="list-action-tag">${s.action}</span>`
        : '<span style="color: #94a3b8;">—</span>';
      const outcomesHtml = (s.outcomes && s.outcomes.length > 0)
        ? s.outcomes.map(st => `<div>${problem.formatState(st)}</div>`).join('')
        : '<span style="color: #94a3b8;">—</span>';

      let resultHtml = '<span style="color: #2563eb; font-weight: 700;">Try action</span>';
      if (s.resultType === 'GOAL' || s.isGoal) {
        resultHtml = '<span style="color: #059669; font-weight: 800;">✓ Goal reached!</span>';
      } else if (s.resultType === 'DEPTH_LIMIT') {
        resultHtml = `<span style="color: #d97706; font-weight: 700;">✂ Depth limit (${nondetLimit})</span>`;
      } else if (s.resultType === 'CYCLE') {
        resultHtml = '<span style="color: #dc2626; font-weight: 700;">↻ Cycle detected!</span>';
      } else if (s.resultType === 'AND_CHECK') {
        resultHtml = '<span style="color: #7c3aed; font-weight: 700;">Kiểm tra outcomes</span>';
      } else if (s.resultType === 'OUTCOME_FAILED') {
        resultHtml = '<span style="color: #dc2626; font-weight: 700;">✕ One outcome failed!</span>';
      }

      tr.innerHTML = `
        <td><strong>${s.step}</strong></td>
        <td>${typeBadge}</td>
        <td><strong>${s.depth}</strong></td>
        <td style="color: var(--primary); font-weight: 600;">${problem.formatState(s.node.state)}</td>
        <td>${actionHtml}</td>
        <td style="text-align: left; font-size: 0.78rem;">${outcomesHtml}</td>
        <td>${resultHtml}</td>
      `;
    } else if (isLBS) {
      const beamHtml = (s.beamStates || []).map(b =>
        `<div><span style="color: var(--primary); font-weight: 600;">${problem.formatState(b.state)}</span> <span style="color: var(--text-muted);">(h=${b.h})</span></div>`
      ).join('');
      const selectedHtml = (s.selectedStates && s.selectedStates.length > 0)
        ? s.selectedStates.map(sel =>
            `<div><span style="font-weight: 600;">${problem.formatState(sel.state)}</span> <span class="list-action-tag">${sel.action}</span> <span style="color: #2563eb; font-weight: 700;">h=${sel.h}</span></div>`
          ).join('')
        : '<span style="color: #94a3b8;">—</span>';

      let resultHtml = '<span style="color: #2563eb; font-weight: 700;">Chọn Top K-NS</span>';
      if (s.resultType === 'SUCCESS' || s.isGoal) {
        resultHtml = '<span style="color: #059669; font-weight: 800;">✓ GOAL FOUND!</span>';
      } else if (s.resultType === 'FAILURE') {
        resultHtml = '<span style="color: #dc2626; font-weight: 700;">Failure</span>';
      }

      tr.innerHTML = `
        <td><strong>${s.step}</strong></td>
        <td style="text-align: left; font-size: 0.78rem;">${beamHtml}</td>
        <td><strong>${s.neighborCount}</strong></td>
        <td style="text-align: left; font-size: 0.78rem;">${selectedHtml}</td>
        <td>${resultHtml}</td>
      `;
    } else if (isHC) {
      let resultHtml = '<span style="color: #2563eb; font-weight: 700;">Di chuyển (h giảm)</span>';
      if (s.resultType === 'LOCAL_OPT') {
        resultHtml = '<span style="color: #d97706; font-weight: 700;">⛰ Cực trị địa phương</span>';
      } else if (s.resultType === 'SUCCESS' || s.isGoal) {
        resultHtml = '<span style="color: #059669; font-weight: 800;">✓ Success (Đích)</span>';
      } else if (s.resultType === 'FAILURE') {
        resultHtml = '<span style="color: #dc2626; font-weight: 700;">Failure</span>';
      }

      const actionHtml = (s.action && s.action !== '-')
        ? `<span class="list-action-tag">${s.action}</span>`
        : '<span style="color: #94a3b8;">—</span>';
      const nextStateHtml = s.nextState
        ? `<span style="color: var(--text-main); font-weight: 600;">${problem.formatState(s.nextState)}</span>`
        : '<span style="color: #94a3b8;">—</span>';

      tr.innerHTML = `
        <td><strong>${s.step}</strong></td>
        <td style="color: var(--primary); font-weight: 600;">${problem.formatState(s.node.state)}</td>
        <td><strong>${s.h}</strong></td>
        <td>${actionHtml}</td>
        <td>${nextStateHtml}</td>
        <td><strong>${s.bestH}</strong></td>
        <td>${resultHtml}</td>
      `;
    } else if (isSA) {
      let resultHtml = '<span style="color: #2563eb; font-weight: 700;">Chấp nhận (Tốt hơn)</span>';
      if (s.resultType === 'SA_PROB') {
        resultHtml = '<span style="color: #7c3aed; font-weight: 700;">Chấp nhận (Xác suất)</span>';
      } else if (s.resultType === 'COOLING_STOP') {
        resultHtml = '<span style="color: #d97706; font-weight: 700;">❄ Dừng làm nguội</span>';
      } else if (s.resultType === 'SUCCESS' || s.isGoal) {
        resultHtml = '<span style="color: #059669; font-weight: 800;">✓ Success (Đích)</span>';
      }

      const actionHtml = (s.action && s.action !== '-')
        ? `<span class="list-action-tag">${s.action}</span>`
        : '<span style="color: #94a3b8;">—</span>';
      const nextStateHtml = s.nextState
        ? `<span style="color: var(--text-main); font-weight: 600;">${problem.formatState(s.nextState)}</span>`
        : '<span style="color: #94a3b8;">—</span>';

      tr.innerHTML = `
        <td><strong>${s.step}</strong></td>
        <td style="color: var(--primary); font-weight: 600;">${problem.formatState(s.node.state)}</td>
        <td><strong>${s.h}</strong></td>
        <td>${actionHtml}</td>
        <td>${nextStateHtml}</td>
        <td>${s.temp}</td>
        <td>${s.deltaE > 0 ? `+${s.deltaE}` : s.deltaE}</td>
        <td>${s.prob}</td>
        <td>${resultHtml}</td>
      `;
    } else if (isRBFS) {
      let resultHtml = '<span style="color: #2563eb; font-weight: 700;">Recursive</span>';
      if (s.resultType === 'BACKTRACK') {
        resultHtml = '<span style="color: #d97706; font-weight: 700;">Backtrack</span>';
      } else if (s.resultType === 'SUCCESS' || s.isGoal) {
        resultHtml = '<span style="color: #059669; font-weight: 800;">✓ Success (Đích)</span>';
      } else if (s.resultType === 'FAILURE') {
        resultHtml = '<span style="color: #dc2626; font-weight: 700;">Failure</span>';
      }

      const actionHtml = (s.action && s.action !== '-')
        ? `<span class="list-action-tag">${s.action}</span>`
        : '<span style="color: #94a3b8;">—</span>';
      const nextStateHtml = s.nextState
        ? `<span style="color: var(--text-main); font-weight: 600;">${problem.formatState(s.nextState)}</span>`
        : '<span style="color: #94a3b8;">—</span>';

      tr.innerHTML = `
        <td><strong>${s.step}</strong></td>
        <td style="color: var(--primary); font-weight: 600;">${problem.formatState(s.node.state)}</td>
        <td><strong>${s.depth}</strong></td>
        <td>${actionHtml}</td>
        <td>${nextStateHtml}</td>
        <td><strong>${formatRbfsVal(s.bestF)}</strong></td>
        <td>${formatRbfsVal(s.altF)}</td>
        <td>${formatRbfsVal(s.fLimit)}</td>
        <td>${resultHtml}</td>
      `;
    } else if (isRecursive) {
      let resultHtml = '<span style="color: #2563eb; font-weight: 700;">Recursive</span>';
      if (s.resultType === 'CUTOFF' || s.isCutoff) {
        resultHtml = '<span style="color: #d97706; font-weight: 700;">Cutoff</span>';
      } else if (s.resultType === 'SUCCESS' || s.isGoal) {
        resultHtml = '<span style="color: #059669; font-weight: 800;">✓ Success (Đích)</span>';
      } else if (s.resultType === 'FAILURE') {
        resultHtml = '<span style="color: #dc2626; font-weight: 700;">Failure</span>';
      }

      const actionHtml = (s.action && s.action !== '-')
        ? `<span class="list-action-tag">${s.action}</span>`
        : '<span style="color: #94a3b8;">—</span>';
      const nextStateHtml = s.nextState
        ? `<span style="color: var(--text-main); font-weight: 600;">${problem.formatState(s.nextState)}</span>`
        : '<span style="color: #94a3b8;">—</span>';
      const limitCell = isIDS ? `<td><span class="list-action-tag">L=${s.iterLimit}</span></td>` : '';

      tr.innerHTML = `
        <td><strong>${s.step}</strong></td>
        ${limitCell}
        <td style="color: var(--primary); font-weight: 600;">${problem.formatState(s.node.state)}</td>
        <td><strong>${s.depth}</strong></td>
        <td>${actionHtml}</td>
        <td>${nextStateHtml}</td>
        <td>${resultHtml}</td>
      `;
    } else {
      const fCount = s.frontierCount !== undefined ? s.frontierCount : s.frontierSnapshot.length;
      const frontierBrief = fCount > 0 ? `[${fCount} nodes]` : '[]';

      let goalText = '<span style="color: #94a3b8;">False</span>';
      if (s.isGoal) {
        goalText = '<span style="color: #059669; font-weight: 800;">✓ ĐÍCH (TRUE)</span>';
      } else if (s.isCutoff) {
        goalText = '<span style="color: #d97706; font-weight: 700;">✂ CUTOFF</span>';
      }

      let metricDisplay = `<strong>${s.cost}</strong>`;
      if (isGBFS) {
        metricDisplay = `<strong>${s.h}</strong>`;
      } else if (isASTAR) {
        metricDisplay = `<strong>${s.f}</strong> <span style="font-size:0.75rem;color:var(--text-muted);">(g=${s.cost}, h=${s.h})</span>`;
      }
      tr.innerHTML = `
        <td><strong>${s.step}</strong></td>
        <td style="color: var(--primary); font-weight: 600;">${problem.formatState(s.node.state)}</td>
        <td><span class="list-action-tag">${s.action}</span></td>
        <td>${metricDisplay}</td>
        <td>${frontierBrief}</td>
        <td>${s.exploredCount} nodes</td>
        <td>${goalText}</td>
      `;
    }

    tr.onclick = () => {
      pausePlayback();
      applyStep(idx);
    };
    return tr;
  };

  if (!isLarge) {
    steps.forEach((s, idx) => {
      fragment.appendChild(createRow(s, idx));
    });
  } else {
    for (let i = 0; i < headCount; i++) {
      fragment.appendChild(createRow(steps[i], i));
    }
    const omitTr = document.createElement('tr');
    omitTr.className = 'table-omitted-row';
    const omitCols = (isRBFS || isSA) ? 9 : ((isNONDET || isUNOBS) ? 7 : (isLBS ? 5 : (isDLS ? 6 : 7)));
    omitTr.innerHTML = `
      <td colspan="${omitCols}" style="text-align: center; color: #64748b; font-style: italic; background: #f8fafc; padding: 10px; font-size: 0.8rem;">
        ... Đã ẩn ${steps.length - headCount - tailCount} bước trung gian để giao diện chạy siêu mượt (Tổng số bước: ${steps.length} steps) ...
      </td>
    `;
    fragment.appendChild(omitTr);
    for (let i = steps.length - tailCount; i < steps.length; i++) {
      fragment.appendChild(createRow(steps[i], i));
    }
  }

  tbody.appendChild(fragment);
}

function initializeSearch() {
  pausePlayback();
  const problem = getCurrentProblem();

  const searchResult = runSearch(currentAlgorithm, currentState, problem, dlsLimit);
  traceSteps = searchResult.steps;
  solutionPath = searchResult.solutionPath;
  foundDepthLimit = (searchResult.foundLimit !== undefined) ? searchResult.foundLimit : null;
  searchStatus = searchResult.status || (solutionPath ? 'FOUND' : 'FAILURE');

  renderTraceTable(traceSteps, problem);
  applyStep(0);
}

function onProblemChange(problemId) {
  currentProblemId = problemId;
  const problem = getCurrentProblem();
  populatePresets(problem);
  currentState = [...problem.defaultState];

  const customInput = document.getElementById('customStateInput');
  if (problemId === 'vacuum') {
    customInput.value = 'A, D, D';
    customInput.placeholder = 'A, D, D (Vị trí, Phòng A, Phòng B)';
  } else {
    customInput.value = problem.defaultState.join(', ');
    customInput.placeholder = '1, 2, 3, 4, 0, 6, 7, 5, 8';
  }

  initializeSearch();
}

function onAlgorithmChange(algoName) {
  currentAlgorithm = algoName;
  const badge = document.getElementById('frontierTypeBadge');
  const frontierTitle = document.getElementById('frontierBoxTitle');
  const dlsBox = document.getElementById('dlsLimitBox');
  const saBox = document.getElementById('saControlBox');
  const beamKBox = document.getElementById('beamKBox');
  const nondetBox = document.getElementById('nondetLimitBox');
  const unobsBox = document.getElementById('unobsLimitBox');
  const partialBox = document.getElementById('partialLimitBox');
  const hRow = document.getElementById('nodeHeuristicRow');
  const hLabel = document.getElementById('nodeHeuristicLabel');
  const fRow = document.getElementById('nodeFRow');
  const fLimRow = document.getElementById('nodeFLimitRow');
  const tempRow = document.getElementById('nodeTempRow');

  if (dlsBox) {
    dlsBox.style.display = (algoName === 'DLS') ? 'flex' : 'none';
  }
  if (saBox) {
    saBox.style.display = (algoName === 'SA') ? 'flex' : 'none';
  }
  if (beamKBox) {
    beamKBox.style.display = (algoName === 'LBS') ? 'flex' : 'none';
  }
  if (nondetBox) {
    nondetBox.style.display = (algoName === 'NONDET') ? 'flex' : 'none';
  }
  if (unobsBox) {
    unobsBox.style.display = (algoName === 'UNOBS') ? 'flex' : 'none';
  }
  if (partialBox) {
    partialBox.style.display = (algoName === 'PARTIAL') ? 'flex' : 'none';
  }
  if (hRow) {
    hRow.style.display = (algoName === 'GBFS' || algoName === 'ASTAR' || algoName === 'RBFS' || algoName === 'HC' || algoName === 'SA' || algoName === 'LBS') ? 'flex' : 'none';
  }
  if (hLabel) {
    hLabel.textContent = (algoName === 'LBS') ? 'Score h(n):' : 'Heuristic h(n):';
  }
  if (frontierTitle) {
    frontierTitle.textContent = (algoName === 'LBS')
      ? 'NEIGHBOR STATES (Trạng thái lân cận)'
      : ((algoName === 'UNOBS' || algoName === 'PARTIAL') ? 'FRONTIER STACK (Belief States)' : 'FRONTIER (Tập biên)');
  }
  if (fRow) {
    fRow.style.display = (algoName === 'ASTAR' || algoName === 'RBFS') ? 'flex' : 'none';
  }
  if (fLimRow) {
    fLimRow.style.display = (algoName === 'RBFS') ? 'flex' : 'none';
  }
  if (tempRow) {
    tempRow.style.display = (algoName === 'SA') ? 'flex' : 'none';
  }

  if (algoName === 'BFS') {
    badge.textContent = 'FIFO Queue';
  } else if (algoName === 'DFS') {
    badge.textContent = 'LIFO Stack';
  } else if (algoName === 'UCS') {
    badge.textContent = 'Priority Queue (Min-Heap g)';
  } else if (algoName === 'DLS') {
    badge.textContent = `Depth-Limited (L=${dlsLimit})`;
  } else if (algoName === 'IDS') {
    badge.textContent = 'Iterative Deepening (L=0..n)';
  } else if (algoName === 'GBFS') {
    badge.textContent = 'Priority Queue (Min-Heap h)';
  } else if (algoName === 'ASTAR') {
    badge.textContent = 'Priority Queue (Min-Heap f=g+h)';
  } else if (algoName === 'RBFS') {
    badge.textContent = 'Recursive Best-First (F-limit)';
  } else if (algoName === 'HC') {
    badge.textContent = 'Local Search (Steepest Ascent)';
  } else if (algoName === 'SA') {
    badge.textContent = 'Simulated Annealing (T=10, α=0.995)';
  } else if (algoName === 'LBS') {
    badge.textContent = `Local Beam Search (K=${beamK})`;
  } else if (algoName === 'NONDET') {
    badge.textContent = `AND-OR Search (Limit=${nondetLimit})`;
  } else if (algoName === 'UNOBS') {
    badge.textContent = `Unobservable DFS (Limit=${unobsLimit})`;
  } else if (algoName === 'PARTIAL') {
    badge.textContent = `Partially Observable DFS (Limit=${partialLimit})`;
  }
  initializeSearch();
}

function onPartialLimitChange(val) {
  const parsed = parseInt(val, 10);
  if (isNaN(parsed) || parsed < 1) return;
  partialLimit = Math.min(30, parsed);
  if (currentAlgorithm === 'PARTIAL') {
    document.getElementById('frontierTypeBadge').textContent = `Partially Observable DFS (Limit=${partialLimit})`;
    initializeSearch();
  }
}

function onUnobsLimitChange(val) {
  const parsed = parseInt(val, 10);
  if (isNaN(parsed) || parsed < 1) return;
  unobsLimit = Math.min(30, parsed);
  if (currentAlgorithm === 'UNOBS') {
    document.getElementById('frontierTypeBadge').textContent = `Unobservable DFS (Limit=${unobsLimit})`;
    initializeSearch();
  }
}

function onNondetLimitChange(val) {
  const parsed = parseInt(val, 10);
  if (isNaN(parsed) || parsed < 1) return;
  nondetLimit = Math.min(30, parsed);
  if (currentAlgorithm === 'NONDET') {
    document.getElementById('frontierTypeBadge').textContent = `AND-OR Search (Limit=${nondetLimit})`;
    initializeSearch();
  }
}

function onBeamKChange(val) {
  const parsed = parseInt(val, 10);
  if (isNaN(parsed) || parsed < 1) return;
  beamK = Math.min(20, parsed);
  if (currentAlgorithm === 'LBS') {
    document.getElementById('frontierTypeBadge').textContent = `Local Beam Search (K=${beamK})`;
    initializeSearch();
  }
}

function onDlsLimitChange(val) {
  const parsed = parseInt(val, 10);
  if (isNaN(parsed) || parsed < 0) return;
  dlsLimit = Math.min(50, parsed);
  if (currentAlgorithm === 'DLS') {
    document.getElementById('frontierTypeBadge').textContent = `Depth-Limited (L=${dlsLimit})`;
    initializeSearch();
  }
}

function onPresetChange(presetId) {
  const problem = getCurrentProblem();
  const customBox = document.getElementById('customInputBox');

  if (presetId === 'custom') {
    customBox.style.display = 'flex';
    document.getElementById('customStateInput').focus();
    setCustomState();
    return;
  }
  customBox.style.display = 'none';

  const preset = problem.presets.find(p => p.id === presetId);
  if (preset) {
    currentState = [...preset.state];
    document.getElementById('customStateInput').value = preset.state.join(', ');
    initializeSearch();
  }
}

function populatePresets(problem) {
  const select = document.getElementById('presetSelect');
  select.innerHTML = '';

  problem.presets.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    select.appendChild(opt);
  });

  const customOpt = document.createElement('option');
  customOpt.value = 'custom';
  customOpt.textContent = '✏ Tự nhập trạng thái';
  select.appendChild(customOpt);
}

function parseStateInput(str) {
  if (!str) return null;
  const matches = str.match(/\d+/g);
  if (!matches) return null;
  return matches.map(Number);
}

function parseVacuumInput(str) {
  if (!str) return null;
  const letters = str.toUpperCase().match(/[ABCD]/g);
  if (!letters || letters.length !== 3) return null;
  const [pos, rA, rB] = letters;
  if ((pos !== 'A' && pos !== 'B') || (rA !== 'C' && rA !== 'D') || (rB !== 'C' && rB !== 'D')) {
    return null;
  }
  return [pos, rA, rB];
}

function countInversions(arr) {
  const nums = arr.filter(x => x !== 0);
  let inv = 0;
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] > nums[j]) inv++;
    }
  }
  return inv;
}

function setCustomState() {
  const inputEl = document.getElementById('customStateInput');
  const val = inputEl.value.trim();

  if (currentProblemId === 'vacuum') {
    const parts = parseVacuumInput(val);
    if (!parts) {
      alert('Vui lòng nhập đúng 3 ký tự (Vị trí A/B, Trạng thái phòng A C/D, Trạng thái phòng B C/D)!\nVí dụ: A, D, D hoặc B, C, D');
      return;
    }
    inputEl.value = parts.join(', ');
    currentState = parts;
    initializeSearch();
    return;
  }

  const parts = parseStateInput(val);
  if (!parts || parts.length !== 9) {
    alert('Vui lòng nhập đủ 9 số từ 0 đến 8!\n(Ví dụ: 1, 2, 3, 4, 0, 6, 7, 5, 8 hoặc 1 2 3 4 0 6 7 5 8)');
    return;
  }

  const setNums = new Set(parts);
  if (setNums.size !== 9 || ![0, 1, 2, 3, 4, 5, 6, 7, 8].every(k => setNums.has(k))) {
    alert('Trạng thái phải gồm đủ 9 chữ số từ 0 đến 8 không trùng lặp!');
    return;
  }

  inputEl.value = parts.join(', ');
  const inv = countInversions(parts);
  if (inv % 2 !== 0) {
    const autoFix = confirm(
      `Lưu ý: Trạng thái này có số nghịch thế lẻ (${inv}), không thể giải về đích (1, 2, 3, 4, 5, 6, 7, 8, 0).\n\n` +
      `Bấm OK để tự động hoán đổi 2 ô thành trạng thái có lời giải, hoặc Cancel để giữ nguyên.`
    );
    if (autoFix) {
      const idx1 = parts.findIndex(x => x !== 0);
      const idx2 = parts.findIndex((x, i) => x !== 0 && i > idx1);
      const temp = parts[idx1];
      parts[idx1] = parts[idx2];
      parts[idx2] = temp;
      inputEl.value = parts.join(', ');
    }
  }

  currentState = parts;
  initializeSearch();
}

function generateRandomSolvable() {
  const problem = getCurrentProblem();
  const inputEl = document.getElementById('customStateInput');

  if (currentProblemId === 'vacuum') {
    const positions = ['A', 'B'];
    const dirtStates = ['D', 'C'];
    const rndPos = positions[Math.floor(Math.random() * positions.length)];
    const rndA = dirtStates[Math.floor(Math.random() * dirtStates.length)];
    const rndB = dirtStates[Math.floor(Math.random() * dirtStates.length)];
    const newState = [rndPos, rndA, rndB];
    inputEl.value = newState.join(', ');
    currentState = newState;
    initializeSearch();
    return;
  }

  let state = [...problem.goalState];
  const moves = [
    [-1, 0], [1, 0], [0, -1], [0, 1]
  ];
  let lastMove = null;
  const numSteps = 15;

  for (let s = 0; s < numSteps; s++) {
    const zero = state.indexOf(0);
    const r = Math.floor(zero / 3);
    const c = zero % 3;
    const validMoves = moves.filter(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= 3 || nc < 0 || nc >= 3) return false;
      if (lastMove && dr === -lastMove[0] && dc === -lastMove[1]) return false;
      return true;
    });
    const m = validMoves[Math.floor(Math.random() * validMoves.length)];
    const nr = r + m[0];
    const nc = c + m[1];
    const newIdx = nr * 3 + nc;
    state[zero] = state[newIdx];
    state[newIdx] = 0;
    lastMove = m;
  }

  inputEl.value = state.join(', ');
  currentState = state;
  initializeSearch();
}

function togglePlayPause() {
  if (isPlaying) {
    pausePlayback();
  } else {
    startPlayback();
  }
}

function startPlayback() {
  if (currentStepIndex >= traceSteps.length - 1) {
    currentStepIndex = 0;
  }
  isPlaying = true;
  document.getElementById('playIcon').textContent = '⏸';
  document.getElementById('playText').textContent = 'Tạm dừng';

  playTimer = setInterval(() => {
    if (currentStepIndex < traceSteps.length - 1) {
      applyStep(currentStepIndex + 1);
    } else {
      pausePlayback();
    }
  }, stepDelay);
}

function pausePlayback() {
  isPlaying = false;
  if (playTimer) {
    clearInterval(playTimer);
    playTimer = null;
  }
  document.getElementById('playIcon').textContent = '▶';
  document.getElementById('playText').textContent = 'Chạy';
}

function stepNext() {
  pausePlayback();
  if (currentStepIndex < traceSteps.length - 1) {
    applyStep(currentStepIndex + 1);
  }
}

function stepPrev() {
  pausePlayback();
  if (currentStepIndex > 0) {
    applyStep(currentStepIndex - 1);
  }
}

function resetPlayback() {
  pausePlayback();
  applyStep(0);
}

function jumpToGoal() {
  pausePlayback();
  if (traceSteps.length > 0) {
    applyStep(traceSteps.length - 1);
  }
}

function updateSpeed(val) {
  stepDelay = parseInt(val, 10);
  document.getElementById('speedText').textContent = `${stepDelay} ms`;
  if (isPlaying) {
    pausePlayback();
    startPlayback();
  }
}

function openModal(id) {
  document.getElementById(id).style.display = 'flex';
}

function closeModal(id) {
  document.getElementById(id).style.display = 'none';
}

function copyTableData() {
  const problem = getCurrentProblem();
  let md = '';
  if (currentAlgorithm === 'UNOBS' || currentAlgorithm === 'PARTIAL') {
    md = `| Step | Depth | Belief State | Generated Nodes | Frontier | Explored | Result |\n|---|---|---|---|---|---|---|\n`;
    traceSteps.forEach((s) => {
      const genStr = (s.generated && s.generated.length > 0)
        ? s.generated.map(g => `${g.action}: ${g.beliefLabel}`).join('; ')
        : '-';
      const resStr = s.isGoal ? 'GOAL FOUND' : (s.isCutoff ? 'Depth Limit' : 'Expanding');
      md += `| ${s.step} | ${s.depth} | ${s.beliefLabel} | ${genStr} | ${s.frontierCount} | ${s.exploredCount} | ${resStr} |\n`;
    });
  } else if (currentAlgorithm === 'NONDET') {
    md = `| Step | Type | Depth | State | Action | Outcomes | Results |\n|---|---|---|---|---|---|---|\n`;
    traceSteps.forEach((s) => {
      const outStr = (s.outcomes && s.outcomes.length > 0)
        ? s.outcomes.map(st => problem.formatState(st)).join('; ')
        : '-';
      md += `| ${s.step} | ${s.nodeType} | ${s.depth} | ${problem.formatState(s.node.state)} | ${s.action} | ${outStr} | ${s.resultType} |\n`;
    });
  } else if (currentAlgorithm === 'LBS') {
    md = `| Step | Beam (K=${beamK}) | Neighbors | K-NS Selected | Results |\n|---|---|---|---|---|\n`;
    traceSteps.forEach((s) => {
      const beamStr = (s.beamStates || []).map(b => `${problem.formatState(b.state)} (h=${b.h})`).join('; ');
      const selStr = (s.selectedStates && s.selectedStates.length > 0)
        ? s.selectedStates.map(sel => `${problem.formatState(sel.state)} [${sel.action}] (h=${sel.h})`).join('; ')
        : '-';
      const resStr = s.resultType === 'SUCCESS' ? 'GOAL FOUND' : (s.resultType === 'FAILURE' ? 'Failure' : 'Top K-NS');
      md += `| ${s.step} | ${beamStr} | ${s.neighborCount} | ${selStr} | ${resStr} |\n`;
    });
  } else if (currentAlgorithm === 'HC') {
    md = `| Step | State | h(n) | Best Action | Next State | Best h | Results |\n|---|---|---|---|---|---|---|\n`;
    traceSteps.forEach((s) => {
      const nextStr = s.nextState ? problem.formatState(s.nextState) : '-';
      const resStr = s.resultType === 'SUCCESS' ? 'Success'
        : (s.resultType === 'LOCAL_OPT' ? 'Local Optimum'
        : (s.resultType === 'FAILURE' ? 'Failure' : 'Move'));
      md += `| ${s.step} | ${problem.formatState(s.node.state)} | ${s.h} | ${s.action} | ${nextStr} | ${s.bestH} | ${resStr} |\n`;
    });
  } else if (currentAlgorithm === 'SA') {
    md = `| Step | State | h(n) | Action | Next State | T | ΔE | P | Results |\n|---|---|---|---|---|---|---|---|---|\n`;
    traceSteps.forEach((s) => {
      const nextStr = s.nextState ? problem.formatState(s.nextState) : '-';
      const resStr = s.resultType === 'SUCCESS' ? 'Success'
        : (s.resultType === 'COOLING_STOP' ? 'Cooling Stop'
        : (s.resultType === 'SA_PROB' ? 'Accepted (Prob)' : 'Accepted (Better)'));
      md += `| ${s.step} | ${problem.formatState(s.node.state)} | ${s.h} | ${s.action} | ${nextStr} | ${s.temp} | ${s.deltaE} | ${s.prob} | ${resStr} |\n`;
    });
  } else if (currentAlgorithm === 'RBFS') {
    md = `| Step | State | Depth | Action | Next State | Best f | Alt f | F-limit | Results |\n|---|---|---|---|---|---|---|---|---|\n`;
    traceSteps.forEach((s) => {
      const nextStr = s.nextState ? problem.formatState(s.nextState) : '-';
      const resStr = s.resultType === 'SUCCESS' ? 'Success'
        : (s.resultType === 'BACKTRACK' ? 'Backtrack'
        : (s.resultType === 'FAILURE' ? 'Failure' : 'Recursive'));
      md += `| ${s.step} | ${problem.formatState(s.node.state)} | ${s.depth} | ${s.action} | ${nextStr} | ${formatRbfsVal(s.bestF)} | ${formatRbfsVal(s.altF)} | ${formatRbfsVal(s.fLimit)} | ${resStr} |\n`;
    });
  } else if (currentAlgorithm === 'IDS') {
    md = `| Step | Limit | State | Depth | Action | Next State | Results |\n|---|---|---|---|---|---|---|\n`;
    traceSteps.forEach((s) => {
      const nextStr = s.nextState ? problem.formatState(s.nextState) : '-';
      const resStr = s.resultType === 'SUCCESS' ? 'Success'
        : (s.resultType === 'CUTOFF' ? 'Cutoff'
        : (s.resultType === 'FAILURE' ? 'Failure' : 'Recursive'));
      md += `| ${s.step} | L=${s.iterLimit} | ${problem.formatState(s.node.state)} | ${s.depth} | ${s.action} | ${nextStr} | ${resStr} |\n`;
    });
  } else if (currentAlgorithm === 'DLS') {
    md = `| Step | State | Depth | Action | Next State | Results |\n|---|---|---|---|---|---|\n`;
    traceSteps.forEach((s) => {
      const nextStr = s.nextState ? problem.formatState(s.nextState) : '-';
      const resStr = s.resultType === 'SUCCESS' ? 'Success'
        : (s.resultType === 'CUTOFF' ? 'Cutoff'
        : (s.resultType === 'FAILURE' ? 'Failure' : 'Recursive'));
      md += `| ${s.step} | ${problem.formatState(s.node.state)} | ${s.depth} | ${s.action} | ${nextStr} | ${resStr} |\n`;
    });
  } else {
    let metricHeader = 'Path Cost';
    if (currentAlgorithm === 'GBFS') metricHeader = 'h(n)';
    else if (currentAlgorithm === 'ASTAR') metricHeader = 'f(n) = g + h';
    md = `| Step | State | Action | ${metricHeader} | Explored | Goal |\n|---|---|---|---|---|---|\n`;
    traceSteps.forEach((s) => {
      const status = s.isGoal ? 'TRUE' : (s.isCutoff ? 'CUTOFF' : 'False');
      let metricVal = s.cost;
      if (currentAlgorithm === 'GBFS') metricVal = s.h;
      else if (currentAlgorithm === 'ASTAR') metricVal = `${s.f} (g=${s.cost}, h=${s.h})`;
      md += `| ${s.step} | ${problem.formatState(s.node.state)} | ${s.action} | ${metricVal} | ${s.exploredCount} | ${status} |\n`;
    });
  }
  navigator.clipboard.writeText(md).then(() => {
    alert('Đã sao chép bảng Markdown vào bộ nhớ tạm!');
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SearchNode, MinHeap, PROBLEMS, DLS, IDS, GBFS, ASTAR, RBFS, HILL_CLIMBING, SIMULATED_ANNEALING, LOCAL_BEAM_SEARCH, NONDET_SEARCH, UNOBS_SEARCH, PARTIAL_SEARCH, runSearch, countInversions, parseStateInput, parseVacuumInput };
}

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.code === 'Space') {
      e.preventDefault();
      togglePlayPause();
    } else if (e.code === 'ArrowRight') {
      stepNext();
    } else if (e.code === 'ArrowLeft') {
      stepPrev();
    }
  });

  window.onload = function() {
    populatePresets(getCurrentProblem());
    initializeSearch();
  };
}
