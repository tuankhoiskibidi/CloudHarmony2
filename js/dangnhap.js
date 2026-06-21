// ==================== ĐĂNG NHẬP ====================

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    const submitBtn = document.getElementById('submitBtn');

    if (!loginForm) return;

    // Kiểm tra nếu đã đăng nhập thì chuyển hướng
    auth.onAuthStateChanged(function(user) {
        if (user && window.location.pathname.includes('dangnhap.html')) {
            window.location.href = 'index.html';
        }
    });

    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        errorMessage.classList.add('d-none');
        successMessage.classList.add('d-none');

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe')?.checked || false;

        // ========== VALIDATION ==========
        if (!email) {
            showError('⚠️ Vui lòng nhập email!');
            return;
        }

        if (!isValidEmail(email)) {
            showError('⚠️ Email không đúng định dạng!');
            return;
        }

        if (!password) {
            showError('⚠️ Vui lòng nhập mật khẩu!');
            return;
        }

        // ========== ĐĂNG NHẬP FIREBASE ==========
        try {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Đang đăng nhập...';

            // Thiết lập ghi nhớ đăng nhập
            const persistence = rememberMe
                ? firebase.auth.Auth.Persistence.LOCAL
                : firebase.auth.Auth.Persistence.SESSION;

            await auth.setPersistence(persistence);

            // Đăng nhập
            const userCredential = await auth.signInWithEmailAndPassword(email, password);
            const user = userCredential.user;

            console.log('✅ Đăng nhập thành công:', user.uid);

            // Lưu thông tin
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userName', user.displayName || email.split('@')[0]);
            localStorage.setItem('userEmail', user.email);

            // Hiển thị thành công
            successMessage.innerHTML = `✅ Đăng nhập thành công! Chào mừng <strong>${user.displayName || email.split('@')[0]}</strong> trở lại!`;
            successMessage.classList.remove('d-none');

            // Chuyển hướng
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);

        } catch (error) {
            console.error('❌ Lỗi đăng nhập:', error);
            handleFirebaseError(error);
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="bi bi-box-arrow-in-right me-1"></i>Đăng nhập';
        }
    });

    // ========== HÀM PHỤ ==========
    function showError(message) {
        errorMessage.innerHTML = message;
        errorMessage.classList.remove('d-none');
        successMessage.classList.add('d-none');
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function handleFirebaseError(error) {
        switch (error.code) {
            case 'auth/user-not-found':
                showError('⚠️ Email này chưa được đăng ký! <a href="dangki.html">Đăng ký ngay</a>.');
                break;
            case 'auth/wrong-password':
                showError('⚠️ Mật khẩu không đúng! Vui lòng thử lại.');
                break;
            case 'auth/invalid-email':
                showError('⚠️ Email không hợp lệ!');
                break;
            case 'auth/user-disabled':
                showError('⚠️ Tài khoản này đã bị vô hiệu hoá!');
                break;
            case 'auth/too-many-requests':
                showError('⚠️ Bạn đã thử quá nhiều lần! Vui lòng đợi vài phút.');
                break;
            case 'auth/network-request-failed':
                showError('⚠️ Lỗi kết nối mạng! Vui lòng kiểm tra Internet.');
                break;
            default:
                showError('⚠️ Đăng nhập thất bại! Vui lòng thử lại.');
        }
    }
});