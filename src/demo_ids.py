class Node:
    def __init__(self, state, parent=None, action=None, path_cost=0):
        self.state = state
        self.parent = parent
        self.action = action
        self.path_cost = path_cost

def is_goal(node, goal_state):
    return node.state == goal_state

def trace_solution(node):
    path = []
    while node is not None:
        path.append(node)
        node = node.parent
    path.reverse()
    return path

def expand_8puzzle(node):
    children = []
    state = node.state
    zero_index = state.index(0)
    row = zero_index // 3
    col = zero_index % 3

    actions = [
        ("UP", -1, 0, 1),
        ("DOWN", 1, 0, 1),
        ("LEFT", 0, -1, 2),
        ("RIGHT", 0, 1, 2)
    ]

    for action, dr, dc, action_cost in actions:
        new_row = row + dr
        new_col = col + dc

        if 0 <= new_row < 3 and 0 <= new_col < 3:
            new_index = new_row * 3 + new_col
            new_state = list(state)
            new_state[zero_index], new_state[new_index] = (
                new_state[new_index],
                new_state[zero_index]
            )
            children.append(
                Node(
                    state=tuple(new_state),
                    parent=node,
                    action=action,
                    path_cost=node.path_cost + action_cost
                )
            )

    return children

def expand_vacuum(node):
    children = []
    position, room_A, room_B = node.state

    if position == "A" and room_A == "D":
        children.append(
            Node(("A", "C", room_B), parent=node, action="SUCK", path_cost=node.path_cost + 2)
        )
    elif position == "B" and room_B == "D":
        children.append(
            Node(("B", room_A, "C"), parent=node, action="SUCK", path_cost=node.path_cost + 2)
        )

    if position == "A":
        children.append(
            Node(("B", room_A, room_B), parent=node, action="RIGHT", path_cost=node.path_cost + 1)
        )
    elif position == "B":
        children.append(
            Node(("A", room_A, room_B), parent=node, action="LEFT", path_cost=node.path_cost + 1)
        )

    return children

def DLS(initial_state, goal_state, limit, expand_fn=expand_8puzzle):
    initial_node = Node(initial_state)
    return recursive_DLS(initial_node, goal_state, limit, set([initial_state]), expand_fn)

def recursive_DLS(node, goal_state, limit, path_states, expand_fn):
    if is_goal(node, goal_state):
        return trace_solution(node)

    if limit == 0:
        return "CUTOFF"

    cutoff_occurred = False
    for child in expand_fn(node):
        if child.state in path_states:
            continue

        path_states.add(child.state)
        result = recursive_DLS(child, goal_state, limit - 1, path_states, expand_fn)
        path_states.remove(child.state)

        if result == "CUTOFF":
            cutoff_occurred = True
        elif result != "FAILURE":
            return result

    return "CUTOFF" if cutoff_occurred else "FAILURE"

def IDS(initial_state, goal_state, max_depth=50, expand_fn=expand_8puzzle, verbose=True):
    for depth_limit in range(max_depth + 1):
        result = DLS(initial_state, goal_state, depth_limit, expand_fn)

        if isinstance(result, list):
            if verbose:
                print(f"  Limit = {depth_limit}: FOUND!")
            return result, depth_limit

        if result == "FAILURE":
            if verbose:
                print(f"  Limit = {depth_limit}: FAILURE!")
            return "FAILURE", depth_limit

        if verbose:
            print(f"  Limit = {depth_limit}: CUTOFF")

    return "CUTOFF", max_depth

def IDS_8puzzle(initial_state, goal_state, max_depth=50):
    return IDS(initial_state, goal_state, max_depth, expand_fn=expand_8puzzle)

def IDS_vacuum(initial_state, goal_state, max_depth=50):
    return IDS(initial_state, goal_state, max_depth, expand_fn=expand_vacuum)

if __name__ == "__main__":
    print("=" * 60)
    print("1. IDS - BÀI TOÁN 8-PUZZLE")
    print("=" * 60)
    initial_8puzzle = (
        1, 2, 3,
        4, 0, 6,
        7, 5, 8
    )
    goal_8puzzle = (
        1, 2, 3,
        4, 5, 6,
        7, 8, 0
    )

    sol_8puzzle, found_depth_8p = IDS_8puzzle(initial_8puzzle, goal_8puzzle, max_depth=20)
    if isinstance(sol_8puzzle, list):
        print(f"Solution found at depth limit = {found_depth_8p}!")
        print("Number of moves:", len(sol_8puzzle) - 1)
        print("Total Path Cost:", sol_8puzzle[-1].path_cost)
        for i, node in enumerate(sol_8puzzle):
            print(f"\nStep {i}: Action = {node.action}, Cost = {node.path_cost}")
            for j in range(0, 9, 3):
                print(node.state[j:j+3])
    else:
        print("Result:", sol_8puzzle)

    print("\n" + "=" * 60)
    print("2. IDS - BÀI TOÁN MÁY HÚT BỤI (VACUUM)")
    print("=" * 60)
    vacuum_initial = ("A", "D", "D")
    vacuum_goal = ("B", "C", "C")

    sol_vacuum, found_depth_vac = IDS_vacuum(vacuum_initial, vacuum_goal, max_depth=10)
    if isinstance(sol_vacuum, list):
        print(f"Solution found at depth limit = {found_depth_vac}!")
        print("Number of actions:", len(sol_vacuum) - 1)
        print("Total Path Cost:", sol_vacuum[-1].path_cost)
        for i, node in enumerate(sol_vacuum):
            print(f"Step {i}: Action = {node.action}, Cost = {node.path_cost}, State = {node.state}")
    else:
        print("Result:", sol_vacuum)
