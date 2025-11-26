let currentTour = []; // array of moves in the current tour
let currentMove = -1; // current step index
let isPlaying = false; 
let playInterval = null;
const BOARD_SIZE = 8;

function run() {
    board();
    tour();
}

function validate(x, y, visited) { // returns valid knight moves from (x, y)
    const moves = [
        {x: x+1, y: y-2}, {x: x+2, y: y-1}, {x: x+2, y: y+1}, {x: x+1, y: y+2},
        {x: x-1, y: y+2}, {x: x-2, y: y+1}, {x: x-2, y: y-1}, {x: x-1, y: y-2}
    ];
    
    return moves.filter(m => 
        m.x >= 0 && m.x < BOARD_SIZE && 
        m.y >= 0 && m.y < BOARD_SIZE && 
        !visited[m.y][m.x]
    );
}

// for a closed tour, you must check if last move can reach first move
/* function validate(last.x, last.y, visited).some(
    m => m.x === first.x && m.y === first.y
) */

function degree(x, y, visited) { // returns number of valid moves from (x, y)
    return validate(x, y, visited).length;
}

function notation(x, y) { // converts (x, y) to chess notation
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const rank = 8 - y;
    return `${files[x]}${rank}`;
}

function tour() { // generates a new knight's tour
    stop();
    document.getElementById('status-text').innerText = "Generating...";
    
    setTimeout(() => {
        let success = false;
        let attempts = 0;

        while (!success && attempts < 1000) {
            attempts++;
            let visited = Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(false));
            let path = [];
            
            let cx = Math.floor(Math.random() * BOARD_SIZE);
            let cy = Math.floor(Math.random() * BOARD_SIZE);
            
            path.push({x: cx, y: cy, notation: notation(cx, cy)});
            visited[cy][cx] = true;

            for (let i = 0; i < 63; i++) {
                let moves = validate(cx, cy, visited);
                if (moves.length === 0) break; // Dead end

                // Warnsdorff's Rule
                moves.sort((a, b) => {
                    let degA = degree(a.x, a.y, visited);
                    let degB = degree(b.x, b.y, visited);
                    return degA - degB + (Math.random() * 0.5 - 0.25); 
                });

                let next = moves[0];
                cx = next.x;
                cy = next.y;
                path.push({x: cx, y: cy, notation: notation(cx, cy)});
                visited[cy][cx] = true;
            }

            if (path.length === 64) {
                currentTour = path;
                success = true;
            }
            // closed tour
        /*  if (path.length === 64) {
                const first = path[0];
                const last = path[63];
                const closingMoves = validate(last.x, last.y, visited);
                const closed = closingMoves.some(m => m.x === first.x && m.y === first.y);
                if (closed) {
                    currentTour = path;
                    success = true;
                }
            } */
        }

        if (success) {
            currentMove = -1;
            table();
            update();
            document.getElementById('status-text').innerText = "Tour Generated";
        } else {
            document.getElementById('status-text').innerText = "Failed (Retry)";
        }
    }, 10);
}

function board() {
    const board = document.getElementById('board');
    board.innerHTML = '';
    
    for (let y = 0; y < BOARD_SIZE; y++) {
        for (let x = 0; x < BOARD_SIZE; x++) {
            const div = document.createElement('div');
            div.className = `square ${(x + y) % 2 === 0 ? 'light' : 'dark'}`;
            div.id = `sq-${x}-${y}`;
            div.innerHTML = `<span class="square-coord">${notation(x,y)}</span><span class="content"></span>`;
            board.appendChild(div);
        }
    }
}

function table() {
    const tbody = document.getElementById('move-table-body');
    tbody.innerHTML = '';
    
    currentTour.forEach((move, index) => {
        const tr = document.createElement('tr');
        tr.id = `row-${index}`;
        tr.className = "border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors cursor-pointer";
        tr.onclick = () => jump(index);
        tr.innerHTML = `
            <td class="px-4 py-2 text-zinc-500 font-mono text-xs">${index + 1}</td>
            <td class="px-4 py-2 font-mono text-xs opacity-70">(${move.x}, ${move.y})</td>
            <td class="px-4 py-2 font-bold text-yellow-400 font-mono">${move.notation}</td>
        `;
        tbody.appendChild(tr);
    });
}

function update() {
    document.getElementById('move-counter').innerText = currentMove + 1;
    const squares = document.querySelectorAll('.square');
    squares.forEach(sq => {
        sq.classList.remove('visited', 'current');
        sq.querySelector('.content').innerText = '';
    });
    const rows = document.querySelectorAll('tbody tr');
    rows.forEach(r => r.classList.remove('active-row'));
    if (currentMove >= 0) {
        for (let i = 0; i <= currentMove; i++) {
            const move = currentTour[i];
            const el = document.getElementById(`sq-${move.x}-${move.y}`);
            if (el) {
                el.classList.add('visited');
                el.querySelector('.content').innerText = i + 1;
            }
        }
        const curr = currentTour[currentMove];
        const currEl = document.getElementById(`sq-${curr.x}-${curr.y}`);
        if (currEl) {
            currEl.classList.add('current');
            currEl.querySelector('.content').innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                    <path d="m19.086 4.285-3.08-3.08a.999.999 0 0 0-1.189-.168l-1.928 1.07A6.974 6.974 0 0 0 10.748 3C7.265 3 4.244 5.253 3.25 8.441a1 1 0 0 0 .584 1.238l1.411.47a.998.998 0 0 0 1.15-.461 3.003 3.003 0 0 1 2.85-1.688c.328 0 .647.054.948.152l-2.073 6.91-4.226 2.113A1 1 0 0 0 4 18.895v2.106c0 .552.448 1 1 1h14c.552 0 1-.448 1-1v-4.008a2 2 0 0 0-1.105-1.789l-4.17-2.085 1.705-5.684a3.987 3.987 0 0 0 2.277-1.12l.061-.061a1 1 0 0 0 .318-.969ZM12 18a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/>
                </svg>
            `;
        }
        const row = document.getElementById(`row-${currentMove}`);
        if (row) {
            row.classList.add('active-row');
            row.scroll({ behavior: 'smooth', block: 'center' });
        }
    }
}

function next() {
    if (currentMove < 63) {
        currentMove++;
        update();
    } else {
        stop();
    }
}

function prev() {
    if (currentMove > -1) {
        currentMove--;
        update();
    }
}

function reset() {
    stop();
    currentMove = -1;
    update();
}

function jump(index) {
    stop();
    currentMove = index;
    update();
}

function play() {
    if (isPlaying) {
        stop();
    } else {
        start();
    }
}

function start() {
    if (currentMove >= 63) currentMove = -1;
    isPlaying = true;
    document.getElementById('play-icon').classList.add('hidden');
    document.getElementById('pause-icon').classList.remove('hidden');
    document.getElementById('play-btn').classList.remove('bg-yellow-400', 'hover:bg-yellow-500');
    document.getElementById('play-btn').classList.add('bg-zinc-700', 'hover:bg-zinc-600');
    playInterval = setInterval(() => {
        if (currentMove < 63) {
            currentMove++;
            update();
        } else {
            stop();
        }
    }, 300);
}

function stop() {
    isPlaying = false;
    clearInterval(playInterval);
    document.getElementById('play-icon').classList.remove('hidden');
    document.getElementById('pause-icon').classList.add('hidden');
    document.getElementById('play-btn').classList.add('bg-yellow-400', 'hover:bg-yellow-500');
    document.getElementById('play-btn').classList.remove('bg-zinc-700', 'hover:bg-zinc-600');
}
