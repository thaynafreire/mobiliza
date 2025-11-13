// fade depois de 2 segundos
setTimeout(() => {
    document.body.classList.add("fade-out");

    // espera o tempo do fade e redireciona
    setTimeout(() => {
        window.location.href = "pages/login.html";
    }, 1000);

}, 1000);



