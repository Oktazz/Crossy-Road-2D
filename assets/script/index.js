
// Tombol mulai game
function startGame() {
    const username = document.getElementById("usernameInput").value.trim();

    if (!username) {
        alert("Masukkan username terlebih dahulu!");
        return;
    }

    // Simpan username sementara untuk game
    localStorage.setItem("currentUsername", username);

    // Pindah ke game
    window.location.href = "game.html";
};

// Tombol hapus leaderboard
function clearLeaderboard() {
    if (confirm("Yakin ingin mereset semua data leaderboard?")) {
        localStorage.removeItem("leaderboard");    
        location.reload(); // refresh untuk update tampilan
    }
};

// Tampilkan leaderboard
function loadLeaderboard() {
    const table = document.getElementById("leaderboardTable");

    let leaderboard = JSON.parse(localStorage.getItem("leaderboard") || "[]");

    // Urutkan dari skor tertinggi → terendah
    leaderboard.sort((a, b) => b.score - a.score);

    // Hanya tampilkan 5 besar
    leaderboard = leaderboard.slice(0, 5);

    leaderboard.forEach((entry, index) => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${entry.username}</td>
            <td>${entry.score}</td>
        `;

        table.appendChild(row);
    });
}


loadLeaderboard();
