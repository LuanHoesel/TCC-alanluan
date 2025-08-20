document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('cadastroForm');

  const fotoCriancaInput = document.getElementById('foto_crianca');
  const fotoCriancaPreview = document.getElementById('foto_crianca_preview');
  const fotoResponsavelInput = document.getElementById('foto_responsavel');
  let fotoResponsavelPreview = document.getElementById('foto_responsavel_preview');

  if (fotoCriancaInput) {
    fotoCriancaInput.addEventListener('change', (event) => {
      const file = event.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = e => { if (fotoCriancaPreview) fotoCriancaPreview.src = e.target.result; };
        reader.readAsDataURL(file);
      } else if (fotoCriancaPreview) {
        fotoCriancaPreview.src = '';
      }
    });
  }

  if (fotoResponsavelInput && !fotoResponsavelPreview) {
    fotoResponsavelPreview = document.createElement('img');
    fotoResponsavelPreview.id = 'foto_responsavel_preview';
    fotoResponsavelPreview.alt = 'Pré-visualização da foto do responsável';
    fotoResponsavelPreview.style.width = '140px';
    fotoResponsavelPreview.style.height = '140px';
    fotoResponsavelPreview.style.borderRadius = '12px';
    fotoResponsavelPreview.style.objectFit = 'cover';
    fotoResponsavelPreview.style.border = '2px dashed #ccc';
    fotoResponsavelPreview.style.marginTop = '10px';
    fotoResponsavelInput.insertAdjacentElement('afterend', fotoResponsavelPreview);
  }

  if (fotoResponsavelInput) {
    fotoResponsavelInput.addEventListener('change', (event) => {
      const file = event.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = e => { if (fotoResponsavelPreview) fotoResponsavelPreview.src = e.target.result; };
        reader.readAsDataURL(file);
      } else if (fotoResponsavelPreview) {
        fotoResponsavelPreview.src = '';
      }
    });
  }

  function validarCPF(cpf) {
    cpf = (cpf || '').replace(/[^\d]+/g, '');
    return cpf.length === 11;
  }
  function validarTelefone(tel) {
    tel = (tel || '').replace(/[^\d]+/g, '');
    return tel.length === 10 || tel.length === 11;
  }

  function getBase64(file) {
    return new Promise((resolve, reject) => {
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = err => reject(err);
      reader.readAsDataURL(file);
    });
  }

  const steps = Array.from(document.querySelectorAll('.form-step'));
  const stepperItems = Array.from(document.querySelectorAll('.stepper-item'));
  const btnProximo = document.getElementById('btnProximo');
  const btnVoltar  = document.getElementById('btnVoltar');
  const btnSalvar  = document.getElementById('btnSalvar');

  const hasWizard = steps.length > 0 && (btnProximo || btnSalvar);
  let current = 1;

  function showStep(n) {
    current = n;

    steps.forEach(step => {
      const s = Number(step.dataset.step);
      step.hidden = s !== current;
    });

    stepperItems.forEach(item => {
      const s = Number(item.dataset.step);
      item.classList.toggle('active', s === current);
      item.classList.toggle('done', s < current);
    });

    if (btnVoltar) {
      btnVoltar.disabled = current === 1;
      btnVoltar.style.visibility = current === 1 ? 'hidden' : 'visible';
    }
    if (btnProximo) btnProximo.hidden = current === steps.length;
    if (btnSalvar)  btnSalvar.hidden  = current !== steps.length;

    const first = steps[current - 1]?.querySelector('input,select,textarea');
    if (first) first.focus({ preventScroll: true });
  }

  function clearStepErrors(stepEl) {
    const fields = Array.from(stepEl.querySelectorAll('input,select,textarea'));
    fields.forEach(f => f.classList?.remove?.('input-error'));
    Array.from(stepEl.querySelectorAll('.error-text')).forEach(el => el.remove());
  }

  function validateStep(n) {
    const stepEl = steps[n - 1];
    if (!stepEl) return true;

    clearStepErrors(stepEl);

    const fields = Array.from(stepEl.querySelectorAll('input,select,textarea'));
    let invalid = false;

    for (const f of fields) {
      if (!f.checkValidity()) {
        invalid = true;
        f.classList?.add?.('input-error');
      }
    }

    if (invalid) {
      stepEl.querySelector(':invalid')?.reportValidity?.();
      return false;
    }
    return true;
  }

  function nextStep() {
    if (!validateStep(current)) return;
    if (current < steps.length) showStep(current + 1);
  }
  function prevStep() {
    if (current > 1) showStep(current - 1);
  }

  btnProximo?.addEventListener('click', nextStep);
  btnVoltar?.addEventListener('click', prevStep);

  stepperItems.forEach(item => {
    item.addEventListener('click', () => {
      const target = Number(item.dataset.step);
      if (Number.isNaN(target) || target === current) return;
      if (target > current && !validateStep(current)) return;
      showStep(target);
    });
  });

  if (hasWizard) showStep(1);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (hasWizard && current !== steps.length) {
      nextStep();
      return;
    }

    if (hasWizard && !validateStep(current)) return;

    const cpf = form.cpf?.value?.trim() || '';
    const telefone = form.telefone_responsavel?.value?.trim() || '';

    if (!validarCPF(cpf)) {
      alert('CPF inválido! Deve conter 11 dígitos numéricos.');
      form.cpf?.focus();
      return;
    }

    if (!validarTelefone(telefone)) {
      alert('Telefone inválido! Deve conter 10 ou 11 dígitos numéricos.');
      form.telefone_responsavel?.focus();
      return;
    }

    const formData = new FormData(form);
    const data = {};
    formData.forEach((value, key) => {
      if (key === 'foto_crianca' || key === 'foto_responsavel') return;
      data[key] = value;
    });

    if (!data.dataCadastro) {
      const agora = new Date();
      data.dataCadastro = agora.toLocaleDateString('pt-BR');
    }

    try {
      const [fotoCriancaBase64, fotoResponsavelBase64] = await Promise.all([
        getBase64(fotoCriancaInput?.files?.[0]),
        getBase64(fotoResponsavelInput?.files?.[0])
      ]);

      data.foto = fotoCriancaBase64 || ''; 
      data.foto_crianca = fotoCriancaBase64 || '';
      data.foto_responsavel = fotoResponsavelBase64 || '';

      localStorage.setItem('cadastroCrianca', JSON.stringify(data));

      const lista = JSON.parse(localStorage.getItem('cadastros') || '[]');
      let idNum = Number(data.id);
      if (!idNum) {
        const maxId = lista.reduce((m, c) => Math.max(m, Number(c.id) || 0), 0);
        idNum = maxId + 1;
      }
      data.id = idNum;

      const idx = lista.findIndex(c => Number(c.id) === idNum);
      if (idx >= 0) {
        lista[idx] = { ...lista[idx], ...data };
      } else {
        lista.push(data);
      }
      localStorage.setItem('cadastros', JSON.stringify(lista));

      alert('Cadastro salvo com sucesso!');
      form.reset();
      if (fotoCriancaPreview) fotoCriancaPreview.src = '';
      if (fotoResponsavelPreview) fotoResponsavelPreview.src = '';

      if (hasWizard) showStep(1);
    } catch (err) {
      console.error(err);
      alert('Erro ao processar as fotos.');
    }
  });
});
