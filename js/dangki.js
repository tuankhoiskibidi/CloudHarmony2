// ==================== ĐĂNG KÝ TÀI KHOẢN ====================

document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    const submitBtn = document.getElementById('submitBtn');

    if (!registerForm) return;

    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        // Ẩn thông báo cũ
        errorMessage.classList.add('d-none');
        successMessage.classList.add('d-none');

        // Lấy giá trị
        const fullName = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // ========== VALIDATION ==========
        if (!fullName) {
            showError('⚠️ Vui lòng nhập họ và tên!');
            return;
        }

        if (!email) {
            showError('⚠️ Vui lòng nhập email!');
            return;
        }

        if (!isValidEmail(email)) {
            showError('⚠️ Email không đúng định dạng!');
            return;
        }

        if (password.length < 6) {
            showError('⚠️ Mật khẩu phải có ít nhất 6 ký tự!');
            return;
        }

        if (password !== confirmPassword) {
            showError('⚠️ Mật khẩu xác nhận không khớp!');
            return;
        }

        // ========== ĐĂNG KÝ FIREBASE ==========
        try {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Đang đăng ký...';

            const userCredential = await auth.createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Cập nhật tên hiển thị
            await user.updateProfile({ displayName: fullName });

            console.log('✅ Đăng ký thành công:', user.uid);

            // Lưu vào localStorage
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userName', fullName);
            localStorage.setItem('userEmail', email);

            // Hiển thị thành công
            successMessage.innerHTML = `✅ Đăng ký thành công! Chào mừng <strong>${fullName}</strong>!`;
            successMessage.classList.remove('d-none');

            // Chuyển hướng
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);

        } catch (error) {
            console.error('❌ Lỗi đăng ký:', error);
            handleFirebaseError(error);
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="bi bi-person-plus me-1"></i>Đăng ký';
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
            case 'auth/email-already-in-use':
                showError('⚠️ Email này đã được đăng ký! Vui lòng dùng email khác hoặc <a href="dangnhap.html">đăng nhập</a>.');
                break;
            case 'auth/invalid-email':
                showError('⚠️ Email không hợp lệ!');
                break;
            case 'auth/operation-not-allowed':
                showError('⚠️ Đăng ký hiện không khả dụng.');
                break;
            case 'auth/weak-password':
                showError('⚠️ Mật khẩu quá yếu! Hãy dùng ít nhất 6 ký tự.');
                break;
            case 'auth/network-request-failed':
                showError('⚠️ Lỗi kết nối mạng! Vui lòng kiểm tra Internet.');
                break;
            default:
                showError('⚠️ Đăng ký thất bại! Vui lòng thử lại.');
        }
    }
});