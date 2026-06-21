document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.password-input').forEach(function(input) {
        const toggleBtn = input.parentElement.querySelector('.toggle-password');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', function() {
                if (input.type === 'password') {
                    input.type = 'text';
                    toggleBtn.innerHTML = '<i class="bi bi-eye-slash"></i>';
                } else {
                    input.type = 'password';
                    toggleBtn.innerHTML = '<i class="bi bi-eye"></i>';
                }
            });
        }
    });
});