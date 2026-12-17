MAX_DEPTH = 5

def goal_test_v(state):
    return state[1] == "C" and state[2] == "C"

def actions_v(state):
    position, room_a, room_b = state
    available = []
    if position == "A":
        available.append("RIGHT")
        if room_a == "D":
            available.append("SUCK")
    else:
        available.append("LEFT")
        if room_b == "D":
            available.append("SUCK")
    return available

def results_v(state, action):
    position, room_a, room_b = state
    if action == "RIGHT":
        return [("B", room_a, room_b)]
    if action == "LEFT":
        return [("A", room_a, room_b)]
    if action == "SUCK":
        if position == "A":
            return [("A", "C", "D"), ("A", "C", "C")]
        return [("B", "D", "C"), ("B", "C", "C")]
    return []

def actions_8(state):
    zero = state.index(0)
    row, col = divmod(zero, 3)
    available = []
    if row > 0:
        available.append("UP")
    if row < 2:
        available.append("DOWN")
    if col > 0:
        available.append("LEFT")
    if col < 2:
        available.append("RIGHT")
    return available

def results_8(state, action):
    zero = state.index(0)
    moves = {"UP": -3, "DOWN": 3, "LEFT": -1, "RIGHT": 1}
    new_pos = zero + moves[action]
    new_state = list(state)
    new_state[zero], new_state[new_pos] = new_state[new_pos], new_state[zero]
    return [tuple(new_state), state]

def or_search(state, path, goal_test, actions_fn, results_fn, max_depth=5, depth=0):
    indent = "  " * depth
    print(indent + "OR-SEARCH:", state)

    if goal_test(state):
        print(indent + "Goal reached!")
        return ("GOAL", state)

    if max_depth is not None and depth >= max_depth:
        print(indent + "Depth limit reached!")
        return None

    if state in path:
        print(indent + "Cycle detected!")
        return None

    new_path = path + [state]
    for action in actions_fn(state):
        print(indent + "Try action:", action)
        outcomes = results_fn(state, action)
        plan = and_search(outcomes, new_path, goal_test, actions_fn, results_fn, max_depth, depth + 1)
        if plan is not None:
            return (action, plan)

    return None

def and_search(states, path, goal_test, actions_fn, results_fn, max_depth=5, depth=0):
    indent = "  " * depth
    print(indent + "AND-SEARCH:", states)

    plans = []
    for state in states:
        plan = or_search(state, path, goal_test, actions_fn, results_fn, max_depth, depth + 1)
        if plan is None:
            print(indent + "One outcome failed!")
            return None
        plans.append((state, plan))

    return plans

if __name__ == "__main__":
    print("=" * 60)
    print("1. NONDETERMINISTIC (AND-OR) - MÁY HÚT BỤI")
    print("=" * 60)
    init_v = ("A", "D", "D")
    sol_v = or_search(init_v, [], goal_test_v, actions_v, results_v, max_depth=MAX_DEPTH)
    print("\nResult:", sol_v if sol_v is not None else "No guaranteed finite plan found.")

    print("\n" + "=" * 60)
    print(f"2. NONDETERMINISTIC (AND-OR) - 8-PUZZLE (MAX_DEPTH = {MAX_DEPTH})")
    print("=" * 60)
    init_8 = (1, 2, 3, 4, 0, 6, 7, 5, 8)
    goal_8 = (1, 2, 3, 4, 5, 6, 7, 8, 0)
    sol_8 = or_search(init_8, [], lambda s: s == goal_8, actions_8, results_8, max_depth=MAX_DEPTH)
    print("\nResult:", sol_8 if sol_8 is not None else "No guaranteed finite plan found.")
