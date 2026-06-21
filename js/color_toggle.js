document.addEventListener('DOMContentLoaded', function () {
    // Tạo nút và thêm vào body
    const btn = document.createElement('button');
    btn.id = 'themeToggle';
    btn.className = 'btn btn-light rounded-circle shadow position-fixed';
    btn.style.cssText = 'bottom: 20px; left: 20px; z-index: 1050; width: 48px; height: 48px;';
    btn.title = 'Chuyển chế độ sáng/tối';
    document.body.appendChild(btn);

    const body = document.body;
    const lightColor = '#f8f9fa';   // Nền sáng
    const darkColor = '#212529';     // Nền tối

    // Hàm áp dụng giao diện
    function applyTheme(theme) {
        if (theme === 'dark') {
            body.style.backgroundColor = darkColor;
            body.style.color = '#f8f9fa';
            btn.innerHTML = '<i class="bi bi-cloud-lightning"></i>';
            btn.title = 'Chuyển sang chế độ sáng';
            btn.classList.remove('btn-light');
            btn.classList.add('btn-dark');
            localStorage.setItem('theme', 'dark');
        } else {
            body.style.backgroundColor = lightColor;
            body.style.color = '#212529';
            btn.innerHTML = '<i class="bi bi-sun"></i>';
            btn.title = 'Chuyển sang chế độ tối';
            btn.classList.remove('btn-dark');
            btn.classList.add('btn-light');
            localStorage.setItem('theme', 'light');
        }
    }

    // Khởi tạo trạng thái từ localStorage
    const savedTheme = localStorage.getItem('theme');
    applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

    // Xử lý nhấn nút
    btn.addEventListener('click', function () {
        const current = localStorage.getItem('theme') === 'dark' ? 'light' : 'dark';
        applyTheme(current);
    });
});
