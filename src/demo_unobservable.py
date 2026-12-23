from itertools import product

initial_state = {
    pos + a + b
    for pos, a, b in product(
        ["A", "B"],
        ["C", "D"],
        ["C", "D"]
    )
}

MAX_DEPTH = 15

ACTIONS = ["SUCK", "LEFT", "RIGHT"]

def transition(state, action):
    pos, a, b = state

    if action == "SUCK":
        if pos == "A":
            a = "C"
        else:
            b = "C"
    elif action == "LEFT":
        pos = "A"
    elif action == "RIGHT":
        pos = "B"

    return pos + a + b

def goal_test(state):
    return all(s[1:] == "CC" for s in state)

def generate_nodes(state):
    nodes = {}
    for action in ACTIONS:
        nodes[action] = {transition(s, action) for s in state}
    return nodes

def dfs_unobservable(init_belief, max_depth=MAX_DEPTH):
    frontier = [(frozenset(init_belief), 0)]
    explored = set()
    step = 0

    while frontier:
        node, depth = frontier.pop()

        if node in explored:
            continue

        print(f"\n========== STEP {step} ==========")
        print("Node:", sorted(node))

        if goal_test(node):
            print("GOAL FOUND!")
            return True

        explored.add(node)
        children = generate_nodes(node)

        print("\nGenerated Nodes:")
        for action, child in children.items():
            print(action, "=", sorted(child))

        for action in ACTIONS:
            child = frozenset(children[action])
            if child in explored:
                continue
            if any(item[0] == child for item in frontier):
                continue
            if depth < max_depth:
                frontier.append((child, depth + 1))

        print("\nFrontier Stack:")
        for item, _ in frontier:
            print(sorted(item))

        print("\nExplored:")
        for item in explored:
            print(sorted(item))

        step += 1

    return False

if __name__ == "__main__":
    print("INITIAL STATE:")
    print(sorted(initial_state))
    result = dfs_unobservable(initial_state, MAX_DEPTH)
    print("\n========== FINAL RESULT ==========")
    print("SUCCESS" if result else "FAILURE")
