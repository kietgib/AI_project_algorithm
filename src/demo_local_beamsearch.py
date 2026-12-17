def heuristic_8(state, goal_state):
    correct = 0
    for i in range(9):
        if state[i] != 0 and state[i] == goal_state[i]:
            correct += 1
    return correct

def successors_8(state):
    result = []
    zero = state.index(0)
    row, col = divmod(zero, 3)
    moves = [
        (-1, 0, "UP"),
        (1, 0, "DOWN"),
        (0, -1, "LEFT"),
        (0, 1, "RIGHT")
    ]

    for dr, dc, action in moves:
        nr, nc = row + dr, col + dc
        if 0 <= nr < 3 and 0 <= nc < 3:
            index = nr * 3 + nc
            new_state = list(state)
            new_state[zero], new_state[index] = new_state[index], new_state[zero]
            result.append((tuple(new_state), action))
    return result

def value_v(state):
    return int(state[1] == "C") + int(state[2] == "C")

def successors_v(state):
    position, a, b = state
    result = []
    if position == "A":
        if a == "D":
            result.append((("A", "C", b), "SUCK"))
        result.append((("B", a, b), "RIGHT"))
    else:
        if b == "D":
            result.append((("B", a, "C"), "SUCK"))
        result.append((("A", a, b), "LEFT"))
    return result

def local_beam_search(initial_states, goal, successors, heuristic, k=2, max_steps=100):
    states = initial_states

    for step in range(max_steps):
        print(f"\n========== STEP {step} ==========")
        for state in states:
            print("State:", state, "| h =", heuristic(state))
            if goal(state):
                print("GOAL FOUND!")
                return state

        all_neighbors = []
        seen = set()
        for state in states:
            for next_state, action in successors(state):
                if next_state not in seen:
                    seen.add(next_state)
                    all_neighbors.append((next_state, action))

        if not all_neighbors:
            return None

        selected = sorted(
            all_neighbors,
            key=lambda x: heuristic(x[0]),
            reverse=True
        )[:k]

        print("K-NS:")
        for state, _ in selected:
            print(" ", state, "| h =", heuristic(state))

        states = [state for state, _ in selected]

    return None

if __name__ == "__main__":
    print("=" * 60)
    print("1. LOCAL BEAM SEARCH - BÀI TOÁN 8-PUZZLE (K = 2)")
    print("=" * 60)
    initial_8 = (
        1, 2, 3,
        0, 4, 6,
        7, 5, 8
    )
    goal_8 = (
        1, 2, 3,
        4, 5, 6,
        7, 8, 0
    )
    result_8 = local_beam_search(
        [initial_8],
        lambda s: s == goal_8,
        successors_8,
        lambda s: heuristic_8(s, goal_8),
        k=2
    )
    print("\nFinal:", result_8)

    print("\n" + "=" * 60)
    print("2. LOCAL BEAM SEARCH - BÀI TOÁN MÁY HÚT BỤI (K = 2)")
    print("=" * 60)
    initial_v = ("A", "D", "D")
    result_v = local_beam_search(
        [initial_v],
        lambda s: s[1] == "C" and s[2] == "C",
        successors_v,
        value_v,
        k=2
    )
    print("\nFinal:", result_v)
