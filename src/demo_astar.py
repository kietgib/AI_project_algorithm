import heapq
from itertools import count

goal_state_8puzzle = (
    1, 2, 3,
    4, 5, 6,
    7, 8, 0
)

goal_state_vacuum = ("B", "C", "C")

def heuristic_8puzzle(state, goal_state=goal_state_8puzzle):
    distance = 0
    for i in range(9):
        value = state[i]
        if value == 0:
            continue
        current_row, current_col = i // 3, i % 3
        goal_index = goal_state.index(value)
        goal_row, goal_col = goal_index // 3, goal_index % 3
        distance += abs(current_row - goal_row) + abs(current_col - goal_col)
    return distance

def get_children_8puzzle(state):
    children = []
    zero = state.index(0)
    row, col = zero // 3, zero % 3

    actions = [
        ("UP", -1, 0),
        ("DOWN", 1, 0),
        ("LEFT", 0, -1),
        ("RIGHT", 0, 1)
    ]

    for action, dr, dc in actions:
        new_row, new_col = row + dr, col + dc
        if 0 <= new_row < 3 and 0 <= new_col < 3:
            new_index = new_row * 3 + new_col
            new_state = list(state)
            new_state[zero], new_state[new_index] = new_state[new_index], new_state[zero]
            children.append((tuple(new_state), action))

    return children

def action_cost_8puzzle(action):
    return 1

def heuristic_vacuum(state):
    _, room_A, room_B = state
    h = 0
    if room_A == "D":
        h += 1
    if room_B == "D":
        h += 1
    return h

def get_children_vacuum(state):
    position, room_A, room_B = state
    children = []

    if position == "A" and room_A == "D":
        children.append((("A", "C", room_B), "SUCK"))
    elif position == "B" and room_B == "D":
        children.append((("B", room_A, "C"), "SUCK"))

    if position == "A":
        children.append((("B", room_A, room_B), "RIGHT"))
    elif position == "B":
        children.append((("A", room_A, room_B), "LEFT"))

    return children

def action_cost_vacuum(action):
    if action == "SUCK":
        return 1
    return 2

def A_STAR(initial_state, goal_state, heuristic_fn, children_fn, cost_fn):
    frontier = []
    counter_id = count()

    g = 0
    h = heuristic_fn(initial_state)
    f = g + h

    heapq.heappush(frontier, (f, next(counter_id), g, initial_state, []))
    g_score = {initial_state: 0}
    explored = set()
    explored_order = []

    while frontier:
        f_node, _, g_node, node, path = heapq.heappop(frontier)

        if g_node != g_score[node]:
            continue

        if node == goal_state:
            return path, g_node, explored_order

        if node not in explored:
            explored.add(node)
            explored_order.append(node)

        for child, action in children_fn(node):
            new_g = g_node + cost_fn(action)

            if new_g < g_score.get(child, float("inf")):
                g_score[child] = new_g
                f_child = new_g + heuristic_fn(child)
                explored.discard(child)
                heapq.heappush(frontier, (f_child, next(counter_id), new_g, child, path + [action]))

    return None, float("inf"), explored_order

if __name__ == "__main__":
    print("=" * 60)
    print("1. A* SEARCH - BÀI TOÁN 8-PUZZLE")
    print("=" * 60)
    initial_8puzzle = (
        1, 2, 3,
        4, 0, 6,
        7, 5, 8
    )
    sol_8p, cost_8p, exp_8p = A_STAR(
        initial_8puzzle,
        goal_state_8puzzle,
        heuristic_8puzzle,
        get_children_8puzzle,
        action_cost_8puzzle
    )
    if sol_8p is not None:
        print("Solution:", sol_8p)
        print("Number of steps:", len(sol_8p))
        print("Total Cost:", cost_8p)
        print("Nodes expanded:", len(exp_8p))
    else:
        print("Failure")

    print("\n" + "=" * 60)
    print("2. A* SEARCH - BÀI TOÁN MÁY HÚT BỤI")
    print("=" * 60)
    initial_vacuum = ("A", "D", "D")
    sol_vac, cost_vac, exp_vac = A_STAR(
        initial_vacuum,
        goal_state_vacuum,
        heuristic_vacuum,
        get_children_vacuum,
        action_cost_vacuum
    )
    if sol_vac is not None:
        print("Solution:", sol_vac)
        print("Number of steps:", len(sol_vac))
        print("Total Cost:", cost_vac)
        print("Nodes expanded:", len(exp_vac))
    else:
        print("Failure")
