def RBFS(problem, state, g, f, f_limit, path_states, actions, depth=0, verbose=True):
    indent = "  " * depth
    if problem["goal"](state):
        return (actions, g), f

    successors = [
        (next_state, action, cost)
        for next_state, action, cost in problem["successors"](state)
        if next_state not in path_states
    ]

    if not successors:
        return None, float("inf")

    nodes = []
    for next_state, action, cost in successors:
        new_g = g + cost
        new_f = max(new_g + problem["heuristic"](next_state), f)
        nodes.append({
            "state": next_state,
            "action": action,
            "g": new_g,
            "f": new_f
        })

    while True:
        nodes.sort(key=lambda x: x["f"])
        best = nodes[0]
        alternative = nodes[1]["f"] if len(nodes) > 1 else float("inf")

        if verbose:
            print(f"{indent}Current: {state}")
            print(f"{indent}Best: {best['state']} ({best['action']})")
            print(f"{indent}Best f = {best['f']} | Alternative f = {alternative} | F-limit = {f_limit}")

        if best["f"] == float("inf") or best["f"] > f_limit:
            if verbose:
                print(f"{indent}BACKTRACK")
            return None, best["f"]

        result, new_f = RBFS(
            problem,
            best["state"],
            best["g"],
            best["f"],
            min(f_limit, alternative),
            path_states | {best["state"]},
            actions + [best["action"]],
            depth + 1,
            verbose
        )

        best["f"] = new_f
        if result is not None:
            return result, best["f"]

def run_RBFS(problem, initial_state, verbose=True):
    solution, _ = RBFS(
        problem=problem,
        state=initial_state,
        g=0,
        f=problem["heuristic"](initial_state),
        f_limit=float("inf"),
        path_states={initial_state},
        actions=[],
        verbose=verbose
    )

    if solution is None:
        print("\nFAILURE: No solution found!")
        return None, 0

    actions, total_cost = solution
    print("\n========== RBFS RESULT ==========")
    print("Solution:", actions)
    print("Number of steps:", len(actions))
    print("Total Cost:", total_cost)
    return actions, total_cost

goal_8puzzle = (
    1, 2, 3,
    4, 5, 6,
    7, 8, 0
)

def heuristic_8puzzle(state):
    distance = 0
    for i in range(9):
        value = state[i]
        if value != 0:
            current_row, current_col = i // 3, i % 3
            goal_index = goal_8puzzle.index(value)
            goal_row, goal_col = goal_index // 3, goal_index % 3
            distance += abs(current_row - goal_row) + abs(current_col - goal_col)
    return distance

def successors_8puzzle(state):
    successors = []
    zero = state.index(0)
    row, col = zero // 3, zero % 3
    moves = [
        (-1, 0, "UP", 1),
        (1, 0, "DOWN", 1),
        (0, -1, "LEFT", 2),
        (0, 1, "RIGHT", 2)
    ]

    for dr, dc, action, cost in moves:
        new_row, new_col = row + dr, col + dc
        if 0 <= new_row < 3 and 0 <= new_col < 3:
            new_index = new_row * 3 + new_col
            new_state = list(state)
            new_state[zero], new_state[new_index] = new_state[new_index], new_state[zero]
            successors.append((tuple(new_state), action, cost))

    return successors

def heuristic_vacuum(state):
    _, room_a, room_b = state
    return (1 if room_a == "D" else 0) + (1 if room_b == "D" else 0)

def successors_vacuum(state):
    position, room_a, room_b = state
    successors = []

    if position == "A" and room_a == "D":
        successors.append((("A", "C", room_b), "SUCK", 1))
    elif position == "B" and room_b == "D":
        successors.append((("B", room_a, "C"), "SUCK", 1))

    if position == "A":
        successors.append((("B", room_a, room_b), "RIGHT", 2))
    elif position == "B":
        successors.append((("A", room_a, room_b), "LEFT", 2))

    return successors

if __name__ == "__main__":
    print("=" * 60)
    print("1. RBFS - BÀI TOÁN 8-PUZZLE")
    print("=" * 60)
    initial_8puzzle = (
        1, 2, 3,
        4, 0, 6,
        7, 5, 8
    )
    problem_8puzzle = {
        "goal": lambda state: state == goal_8puzzle,
        "heuristic": heuristic_8puzzle,
        "successors": successors_8puzzle
    }
    run_RBFS(problem_8puzzle, initial_8puzzle, verbose=True)

    print("\n" + "=" * 60)
    print("2. RBFS - BÀI TOÁN MÁY HÚT BỤI")
    print("=" * 60)
    initial_vacuum = ("A", "D", "D")
    problem_vacuum = {
        "goal": lambda state: state[1] == "C" and state[2] == "C",
        "heuristic": heuristic_vacuum,
        "successors": successors_vacuum
    }
    run_RBFS(problem_vacuum, initial_vacuum, verbose=True)
