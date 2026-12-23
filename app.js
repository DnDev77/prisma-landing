// Prisma Shell, landing: só o botão de copiar o comando
(function () {
  var btn = document.getElementById("copy"), cmd = document.getElementById("cmd");
  if (!btn || !cmd || !navigator.clipboard) return;
  btn.hidden = false;
  btn.addEventListener("click", function () {
    navigator.clipboard.writeText(cmd.textContent).then(function () {
      btn.textContent = "Copiado";
      setTimeout(function () { btn.textContent = "Copiar"; }, 1600);
    });
  });
})();
