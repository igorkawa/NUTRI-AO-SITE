import './style.css';
import { auth, db } from './firebase.js';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signOut,
  deleteUser
} from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, deleteDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { callOpenAIAPI } from './openai.js';

// --- CONFIGURAÇÕES DE PAGAMENTO E ADMIN ---
window.ADMIN_EMAIL = "kawarj840@gmail.com"; 
window.WHATSAPP_NUM = "5579998292627";
window.PIX_NAME = "Igor Kawã Ribeiro de Jesus";

// PREÇOS E LINKS (Substitua as chaves Pix Copia e Cola e Links abaixo quando gerar)
window.PRICE_PREMIUM = "14,99"; // Valor atualizado
window.PIX_COPIA_E_COLA_PREMIUM = "00020126580014BR.GOV.BCB.PIX0136419be4e4-db94-4486-9dc8-0d500109b2f8520400005303986540514.995802BR5925Igor Kawa Ribeiro de Jesu6009SAO PAULO62140510Dj6TJglaJL6304962F";
window.CARTAO_LINK_PREMIUM = "https://mpago.la/1Tdu4rU";

window.PRICE_PRO = "29,99"; // Valor atualizado
window.PIX_COPIA_E_COLA_PRO = "00020126580014BR.GOV.BCB.PIX0136419be4e4-db94-4486-9dc8-0d500109b2f8520400005303986540529.995802BR5925Igor Kawa Ribeiro de Jesu6009SAO PAULO621405107mbYhSLWnA63048B85";
window.CARTAO_LINK_PRO = "https://mpago.la/2KhBq7m";
// ------------------------------------------

document.querySelector('#app').innerHTML = `
  <!-- LANDING PAGE -->
  <div id="landing-page" class="landing-container" style="display: none;">
    <nav class="landing-nav">
      <div class="landing-logo">NUTRIX</div>
      <div class="landing-links">
        <a href="#funcionalidades">Funcionalidades</a>
        <a href="#planos">Planos e Preços</a>
      </div>
      <button class="btn-primary btn-entrar" id="btn-landing-entrar">Entrar</button>
    </nav>

    <header class="landing-hero">
      <h1>O maior software para controle nutricional e evolução física!</h1>
      <p>Junte-se a milhares de usuários e transforme seu corpo e seus resultados com o NUTRIX.</p>
      <button class="btn-primary" id="btn-hero-experimente" style="font-size: 1.2rem; padding: 1rem 2rem; margin-top: 1rem; border-radius: 50px;">Experimente grátis agora!</button>
    </header>

    <section id="funcionalidades" class="landing-section">
      <h2>Recursos e Funcionalidades</h2>
      <div class="features-grid">
        <div class="feature-card">
          <h3 style="font-size: 1.5rem; margin-bottom: 0.5rem;">📊 Calculadora e Metas</h3>
          <p>Calcule seu TMB, TDEE e defina metas de macros com precisão.</p>
        </div>
        <div class="feature-card">
          <h3 style="font-size: 1.5rem; margin-bottom: 0.5rem;">📈 Gráficos de Evolução</h3>
          <p>Acompanhe seu peso e medidas corporais através de gráficos interativos ao longo do tempo.</p>
        </div>
        <div class="feature-card">
          <h3 style="font-size: 1.5rem; margin-bottom: 0.5rem;">✨ IA Nutricional</h3>
          <p>Seu assistente virtual integrado para tirar dúvidas, calcular macros de refeições e sugerir dietas.</p>
        </div>
        <div class="feature-card">
          <h3 style="font-size: 1.5rem; margin-bottom: 0.5rem;">🍎 Diário Alimentar</h3>
          <p>Registre água, refeições e conecte-se aos maiores bancos de alimentos do Brasil.</p>
        </div>
      </div>
    </section>

    <section id="planos" class="landing-section">
      <h2>Planos e Preços</h2>
      <div class="pricing-grid">
        <!-- FREE -->
        <div class="pricing-card">
          <h3>Plano Experimental</h3>
          <p class="price-desc">Conheça melhor o NUTRIX</p>
          <div style="font-size: 2.2rem; font-weight: 800; margin-bottom: 2rem; color: var(--text-primary);">Gratuito<br><span style="font-size: 0.9rem; font-weight: 400; color: var(--text-secondary);">(Uso diário)</span></div>
          <button class="btn-primary" style="background: transparent; border: 1px solid var(--accent-color); color: var(--accent-color);">Experimente agora</button>
          <ul class="pricing-features">
            <li><b>✓</b> Acesso à Calculadora TMB</li>
            <li><b>✓</b> Diário Alimentar</li>
            <li><b>✓</b> Evolução (peso e medidas)</li>
            <li><b>✗</b> Sem acesso à IA Nutricional</li>
            <li><b>✗</b> Sem gestão de pacientes</li>
          </ul>
        </div>
        
        <!-- PREMIUM -->
        <div class="pricing-card popular">
          <div class="popular-badge">Novo</div>
          <h3>Plano Premium</h3>
          <p class="price-desc">O equilíbrio perfeito para usuários</p>
          <div class="price">R$ 14<span>,99/mês</span></div>
          <button class="btn-primary" id="btn-subscribe-premium" style="background: var(--accent-color);">Experimentar 7 dias grátis</button>
          <ul class="pricing-features">
            <li><b>✓</b> Tudo do plano Gratuito</li>
            <li><b>✓</b> Acesso à IA NutriBot</li>
            <li><b>✓</b> Cálculo de refeições por IA</li>
            <li><b>✓</b> Dicas nutricionais personalizadas</li>
            <li><b>✗</b> Sem gestão de pacientes</li>
          </ul>
        </div>

        <!-- NUTRICIONISTA -->
        <div class="pricing-card">
          <h3>Plano Nutri (Pro)</h3>
          <p class="price-desc">A solução completa para consultório</p>
          <div class="price">R$ 29<span>,99/mês</span></div>
          <button class="btn-primary" id="btn-subscribe-pro" style="background: var(--text-primary); color: var(--bg-primary);">Experimentar 7 dias grátis</button>
          <ul class="pricing-features">
            <li><b>✓</b> Tudo do plano Premium</li>
            <li><b>✓</b> Painel exclusivo "Meus Pacientes"</li>
            <li><b>✓</b> Cadastro de pacientes ilimitados</li>
            <li><b>✓</b> Acesse os dados dos pacientes</li>
          </ul>
        </div>
      </div>
    </section>
    
    <footer style="text-align: center; padding: 2rem 0; color: var(--text-secondary); font-size: 0.9rem; border-top: 1px solid rgba(255,255,255,0.05); margin-top: 2rem;">
      NUTRIX © 2026. Todos os direitos reservados.
    </footer>
  </div>

  <div class="app-container" id="main-app" style="display: none;">
    <header style="display: flex; justify-content: space-between; align-items: center;">
      <div>
        <h1>NUTRIX</h1>
        <p>O seu planejador de dieta e evolução física</p>
      </div>
      <div style="text-align: right; display: flex; align-items: center; gap: 1rem;">
        <div style="display: flex; flex-direction: column; align-items: flex-end;">
          <span id="user-role-display" style="font-size: 0.75rem; padding: 2px 6px; border-radius: 4px; background: rgba(196, 113, 237, 0.2); color: #c471ed; margin-bottom: 0.25rem;"></span>
          <span id="user-email-display" style="color: var(--accent-color); font-weight: 600; display: block; margin-bottom: 0.5rem;"></span>
          <div style="display: flex; gap: 0.5rem;">
            <button id="btn-reset-data" class="btn-primary" style="padding: 0.5rem 1rem; margin-top: 0; background: transparent; border: 1px solid #ff595e; color: #ff595e; font-size: 0.9rem;" title="Zerar dados de dieta e evolução">Zerar Dados</button>
            <button id="btn-logout" class="btn-primary" style="padding: 0.5rem 1rem; margin-top: 0; background: transparent; border: 1px solid var(--warning-color); color: var(--warning-color); font-size: 0.9rem;">Sair</button>
          </div>
        </div>
        <button id="btn-profile" class="profile-avatar-btn" title="Meu Perfil">
          <img id="header-avatar-img" src="https://ui-avatars.com/api/?name=User&background=7f5af0&color=fff" alt="Perfil">
        </button>
      </div>
    </header>

    <!-- Tabs Navigation -->
    <div class="tabs-nav">
      <button class="tab-btn active" data-tab="calc-tab">1. TMB</button>
      <button class="tab-btn" data-tab="goals-tab">2. Metas (Macros)</button>
      <button class="tab-btn" data-tab="diet-tab">3. Dieta</button>
      <button class="tab-btn" data-tab="evo-tab">4. Evolução</button>
      <button class="tab-btn" id="btn-tab-alunos" data-tab="alunos-tab" style="display: none; color: #2cb67d; font-weight: bold;">👥 Meus Pacientes</button>
      <button class="tab-btn" data-tab="ai-chat-tab" style="color: #c471ed; font-weight: 600;">✨ IA Nutri</button>
      <button class="tab-btn" id="btn-export-txt" style="color: #2cb67d; border: 1px dashed #2cb67d; margin-right: 0.5rem;">📄 Exportar Texto (TXT)</button>
      <button class="tab-btn" id="btn-export-csv" style="color: var(--warning-color); border: 1px dashed var(--warning-color);">📊 Exportar Planilha (CSV)</button>
      <button class="tab-btn" id="btn-tab-admin" data-tab="admin-tab" style="display: none; color: #f64f59; border: 1px dashed #f64f59;">⚙️ Painel Admin</button>
    </div>

    <!-- TAB 1: Calculadora TMB -->
    <div id="calc-tab" class="tab-content active">
      <div class="glass-panel">
        <form id="calc-form">
          <div class="form-group">
            <label for="name">Nome do Paciente</label>
            <input type="text" id="name" placeholder="Ex: João Silva" required autocomplete="off">
          </div>

          <div class="gender-toggle" id="gender-toggle">
            <button type="button" class="gender-btn active" data-gender="male">Masculino</button>
            <button type="button" class="gender-btn" data-gender="female">Feminino</button>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="age">Idade</label>
              <input type="number" id="age" placeholder="Anos" min="1" required>
            </div>
            <div class="form-group">
              <label for="height">Altura (cm)</label>
              <input type="number" id="height" placeholder="Ex: 175" min="50" required>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="weight">Peso (kg)</label>
              <input type="number" id="weight" placeholder="Ex: 70.5" step="any" min="20" required>
            </div>
            <div class="form-group">
              <label for="bodyfat">Gordura Corporal (%) *</label>
              <input type="number" id="bodyfat" placeholder="Opcional" step="any" min="1" max="60">
            </div>
          </div>

          <div class="form-group">
            <label for="formula">Fórmula TMB</label>
            <select id="formula" required>
              <optgroup label="Adultos e Idosos">
                <option value="harris">Harris-Benedict</option>
                <option value="mifflin">Mifflin-St Jeor</option>
                <option value="fao">FAO/OMS</option>
              </optgroup>
              <optgroup label="Crianças">
                <option value="harris_crianca">Harris-Benedict (Tradicional)</option>
                <option value="schofield">Schofield</option>
              </optgroup>
              <optgroup label="Gestantes">
                <option value="min_saude_gestante_2005">Min. Saúde Gestante</option>
              </optgroup>
            </select>
          </div>

          <div class="form-group" id="trimester-group" style="display: none;">
            <label for="trimester">Trimestre de Gestação</label>
            <select id="trimester">
              <option value="1">1º Trimestre (1 a 13 semanas)</option>
              <option value="2">2º Trimestre (14 a 27 semanas)</option>
              <option value="3">3º Trimestre (28 a 40+ semanas)</option>
            </select>
            <small id="tri-info" style="color: var(--warning-color); display: block; margin-top: 0.5rem; font-weight: bold;"></small>
          </div>

          <div class="form-group">
            <label for="activity">Nível de Atividade</label>
            <select id="activity" required>
              <option value="1.2">Sedentário (Pouco/nenhum exercício)</option>
              <option value="1.375">Levemente Ativo (Exercício 1 a 3 dias/sem)</option>
              <option value="1.55">Moderadamente Ativo (Exercício 3 a 5 dias/sem)</option>
              <option value="1.725">Muito Ativo (Exercício pesado 6 a 7 dias/sem)</option>
              <option value="1.9">Extremamente Ativo (Trabalho braçal/treino 2x ao dia)</option>
            </select>
          </div>

          <button type="submit" class="btn-primary" id="btn-calc">Calcular Gasto Calórico</button>
        </form>
      </div>

      <div class="glass-panel results-panel" id="results-panel">
        <div>
          <h2 style="font-size: 1.5rem; margin-bottom: 0.5rem;" id="result-name">Resultados</h2>
        </div>

        <div class="result-card">
          <span class="result-title">Taxa Metabólica Basal (TMB)</span>
          <div class="result-value" id="tmb-value">-- <span>kcal</span></div>
        </div>

        <div class="result-card highlight">
          <span class="result-title">Gasto Energético Total (TDEE)</span>
          <div class="result-value" id="tdee-value">-- <span>kcal</span></div>
        </div>

        <div class="result-card">
          <span class="result-title">Índice de Massa Corporal (IMC)</span>
          <div class="result-value" id="imc-value">--</div>
          <div style="font-size: 0.9rem; color: var(--text-secondary); margin-top: 0.5rem;" id="imc-class"></div>
        </div>
      </div>
    </div>

    <!-- TAB 2: Metas (Macros) -->
    <div id="goals-tab" class="tab-content">
      <div class="glass-panel">
        <h2 style="font-size: 1.5rem; margin-bottom: 0.5rem; color: var(--text-primary);">Objetivo e Macros</h2>
        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1.5rem;">Defina sua meta de peso semanal e ajuste os macronutrientes.</p>
        
        <div class="form-group" style="margin-bottom: 2rem;">
          <label for="weight-goal">Objetivo de Peso por Semana</label>
          <select id="weight-goal">
            <option value="-500">Perder 0,5 kg (Déficit de ~500 kcal/dia)</option>
            <option value="-250">Perder 0,25 kg (Déficit de ~250 kcal/dia)</option>
            <option value="-100">Perder 0,1 kg (Déficit de ~100 kcal/dia)</option>
            <option value="0" selected>Manter o Peso Atual (Manutenção)</option>
            <option value="100">Ganhar 0,1 kg (Superávit de ~100 kcal/dia)</option>
            <option value="250">Ganhar 0,25 kg (Superávit de ~250 kcal/dia)</option>
            <option value="500">Ganhar 0,5 kg (Superávit de ~500 kcal/dia)</option>
          </select>
        </div>

        <div class="result-card highlight" style="text-align: center; margin-bottom: 2rem;">
          <span class="result-title">Sua Meta Diária (Calorias Alvo)</span>
          <div class="result-value" id="goals-tdee-display">0 <span>kcal</span></div>
          <p style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.5rem;" id="goals-base-tdee">Gasto Basal (TDEE): 0 kcal</p>
        </div>

        <div id="macro-error" style="color: var(--warning-color); font-weight: 600; text-align: center; display: none; margin-bottom: 1rem; padding: 1rem; border: 1px dashed var(--warning-color); border-radius: 12px;">
          A soma das porcentagens deve ser 100%!
        </div>

        <div style="display: grid; grid-template-columns: 1fr; gap: 2rem;">
          <div class="macro-grid">
            <div class="macro-card">
              <span class="macro-title" style="color: var(--color-carb);">Carboidratos</span>
              <div class="macro-value" id="macro-c-grams">0<span>g</span></div>
              <div class="macro-input-group">
                <input type="number" id="input-macro-c" class="macro-input" value="40" min="0" max="100">
                <span style="font-size:1.2rem; font-weight:600; color:var(--text-secondary)">%</span>
              </div>
              <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.5rem;">4 kcal / grama</p>
            </div>
            
            <div class="macro-card">
              <span class="macro-title" style="color: var(--color-prot);">Proteínas</span>
              <div class="macro-value" id="macro-p-grams">0<span>g</span></div>
              <div class="macro-input-group">
                <input type="number" id="input-macro-p" class="macro-input" value="30" min="0" max="100">
                <span style="font-size:1.2rem; font-weight:600; color:var(--text-secondary)">%</span>
              </div>
              <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.5rem;">4 kcal / grama</p>
            </div>
            
            <div class="macro-card">
              <span class="macro-title" style="color: var(--color-fat);">Gorduras</span>
              <div class="macro-value" id="macro-f-grams">0<span>g</span></div>
              <div class="macro-input-group">
                <input type="number" id="input-macro-f" class="macro-input" value="30" min="0" max="100">
                <span style="font-size:1.2rem; font-weight:600; color:var(--text-secondary)">%</span>
              </div>
              <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.5rem;">9 kcal / grama</p>
            </div>
          </div>

          <div class="glass-panel" style="margin-bottom: 0; display: flex; flex-direction: column; align-items: center;">
            <h3 style="margin-bottom: 1rem; color: var(--text-primary);">Consumo Real (% de Calorias)</h3>
            <div style="position: relative; width: 250px; height: 250px;">
              <canvas id="macrosPieChart"></canvas>
            </div>
            <p id="no-diet-msg" style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 1rem; text-align: center;">Adicione alimentos na aba "Dieta" para ver o gráfico.</p>
          </div>
        </div>

        <div class="glass-panel" style="margin-top: 2rem;">
          <h3 style="margin-bottom: 1rem; color: var(--text-primary);">Metas Diárias de Micronutrientes (Estimado)</h3>
          <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1.5rem;">Calculadas com base na sua ingestão calórica e perfil biológico.</p>
          
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;" id="goals-micros-grid">
            <!-- Preenchido via JS -->
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 3: Plano Alimentar -->
    <div id="diet-tab" class="tab-content">
      <div class="glass-panel">

      <!-- Diet Calendar -->
      <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem; display: flex; align-items: center; justify-content: space-between;">
        <div>
          <h3 style="color: var(--accent-color); margin-bottom: 0.2rem;">📅 Diário Alimentar</h3>
          <p style="color: var(--text-secondary); font-size: 0.9rem;">Selecione uma data para visualizar ou editar.</p>
        </div>
        <div>
          <input type="date" id="diet-date-picker" style="padding: 0.5rem 1rem; border-radius: 8px; border: 1px solid var(--border-color); background: rgba(0,0,0,0.3); color: white; font-family: inherit; font-size: 1rem; outline: none; cursor: pointer;">
        </div>
      </div>

        
        <div class="summary-panel">
          <div class="summary-main">
            <div class="summary-item">
              <span class="summary-label">Meta (kcal)</span>
              <div class="summary-value" id="diet-target">0</div>
            </div>
            <div class="summary-item">
              <span class="summary-label">Consumido</span>
              <div class="summary-value" id="diet-consumed">0</div>
            </div>
            <div class="summary-item">
              <span class="summary-label">Restante</span>
              <div class="summary-value" id="diet-remaining" style="color: var(--success-color);">0</div>
            </div>
          </div>
          
          <!-- Macros Summary -->
          <div class="diet-macros-summary">
             <div class="diet-macro-item">
               <span class="diet-macro-label" style="color: var(--color-carb);">Carbo (g)</span>
               <div class="diet-macro-progress"><span id="diet-c-cons">0</span> / <span id="diet-c-target">0</span></div>
             </div>
             <div class="diet-macro-item">
               <span class="diet-macro-label" style="color: var(--color-prot);">Proteína (g)</span>
               <div class="diet-macro-progress"><span id="diet-p-cons">0</span> / <span id="diet-p-target">0</span></div>
             </div>
             <div class="diet-macro-item">
               <span class="diet-macro-label" style="color: var(--color-fat);">Gordura (g)</span>
               <div class="diet-macro-progress"><span id="diet-f-cons">0</span> / <span id="diet-f-target">0</span></div>
             </div>
          </div>
          <button id="btn-full-report" class="btn-primary" style="margin-top: 1rem; width: 100%; background: transparent; border: 1px dashed var(--accent-color); color: var(--accent-color);">📋 Ver Relatório Nutricional Completo</button>

        </div>

        <!-- Water Tracker -->
        <div class="water-panel" style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h3 style="color: #00b4d8; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">💧 Hidratação</h3>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">Meta Diária: <strong id="water-target" style="color: var(--text-primary);">0</strong> ml (<span id="water-target-l">0</span> L)</p>
          </div>
          <div style="flex: 1; min-width: 200px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
              <span style="font-size: 0.9rem; color: var(--text-secondary);">Consumido: <strong id="water-consumed-display" style="color: #00b4d8;">0</strong> ml</span>
              <span style="font-size: 0.9rem; color: var(--text-secondary); font-weight: 600;" id="water-percent">0%</span>
            </div>
            <div style="width: 100%; height: 12px; background: rgba(255,255,255,0.1); border-radius: 6px; overflow: hidden;">
              <div id="water-bar" style="height: 100%; width: 0%; background: linear-gradient(90deg, #118ab2, #00b4d8); transition: width 0.3s ease;"></div>
            </div>
          </div>
          <div style="display: flex; gap: 0.5rem; align-items: center;">

            <div style="display: flex; gap: 0.5rem; align-items: center; background: rgba(0,0,0,0.2); padding: 0.2rem 0.5rem; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05);">
              <input type="number" id="custom-water-input" placeholder="ml" style="width: 60px; padding: 0.3rem; border: none; background: transparent; color: white; outline: none; font-size: 0.9rem; text-align: right;">
              <button id="btn-water-custom" style="background: var(--color-fat); border: none; color: white; padding: 0.3rem 0.6rem; border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: bold;">Add</button>
            </div>

            <button id="btn-water-250" class="btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem; background: #118ab2; margin-top: 0;">+ 250ml</button>
            <button id="btn-water-500" class="btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem; background: #00b4d8; margin-top: 0;">+ 500ml</button>
            <button id="btn-water-reset" class="btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem; background: transparent; border: 1px solid var(--warning-color); color: var(--warning-color); margin-top: 0;">Zerar</button>
          </div>
        </div>

        <div id="meals-container">
          <!-- Refeições injetadas pelo JS -->
        </div>
      </div>
    </div>

    <!-- TAB 4: Evolução -->
    <div id="evo-tab" class="tab-content">
      
      <!-- Seção do Gráfico (Chart.js) -->
      <div class="glass-panel">
        <h2 style="font-size: 1.5rem; margin-bottom: 1.5rem; color: var(--text-primary);">Seu Progresso</h2>
        <div class="form-group" style="max-width: 300px; margin: 0 auto 1.5rem auto;">
          <select id="chart-metric-select">
            <option value="weight">Peso (kg)</option>
            <option value="neck">Pescoço (cm)</option>
            <option value="chest">Peito (cm)</option>
            <option value="waist">Cintura (cm)</option>
            <option value="belly">Abdômen (cm)</option>
            <option value="arm">Braço (cm)</option>
            <option value="thighL">Coxa Esq. (cm)</option>
            <option value="thighR">Coxa Dir. (cm)</option>
            <option value="calfL">Panturrilha Esq. (cm)</option>
            <option value="calfR">Panturrilha Dir. (cm)</option>
          </select>
        </div>
        <div style="position: relative; height: 300px; width: 100%;">
          <canvas id="evolutionChart"></canvas>
        </div>
      </div>

      <div class="glass-panel">
        <h2 style="font-size: 1.5rem; margin-bottom: 1.5rem; color: var(--text-primary);">Nova Medição</h2>
        
        <div style="width: 100%; max-width: 600px; margin: 0 auto;">
          <div>
            <form id="evo-form">
              <div class="form-row">
                <div class="form-group">
                  <label for="evo-date" style="color: var(--accent-color); font-weight: 600;">Data *</label>
                  <input type="date" id="evo-date" required>
                </div>
                <div class="form-group">
                  <label for="evo-weight" style="color: var(--accent-color); font-weight: 600;">Peso (kg) *</label>
                  <input type="number" id="evo-weight" placeholder="Ex: 70.5" step="any" min="20" required>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="evo-neck">Pescoço (cm)</label>
                  <input type="number" id="evo-neck" placeholder="Ex: 40" step="any">
                </div>
                <div class="form-group">
                  <label for="evo-chest">Peito (cm)</label>
                  <input type="number" id="evo-chest" placeholder="Ex: 100" step="any">
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="evo-waist">Cintura (cm)</label>
                  <input type="number" id="evo-waist" placeholder="Ex: 80" step="any">
                </div>
                <div class="form-group">
                  <label for="evo-belly">Abdômen (cm)</label>
                  <input type="number" id="evo-belly" placeholder="Ex: 85" step="any">
                </div>
              </div>

              <div class="form-group">
                <label for="evo-arm">Braço (cm)</label>
                <input type="number" id="evo-arm" placeholder="Ex: 35" step="any">
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="evo-thigh-l">Coxa Esq. (cm)</label>
                  <input type="number" id="evo-thigh-l" placeholder="Ex: 55" step="any">
                </div>
                <div class="form-group">
                  <label for="evo-thigh-r">Coxa Dir. (cm)</label>
                  <input type="number" id="evo-thigh-r" placeholder="Ex: 55" step="any">
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="evo-calf-l">Panturrilha Esq. (cm)</label>
                  <input type="number" id="evo-calf-l" placeholder="Ex: 38" step="any">
                </div>
                <div class="form-group">
                  <label for="evo-calf-r">Panturrilha Dir. (cm)</label>
                  <input type="number" id="evo-calf-r" placeholder="Ex: 38" step="any">
                </div>
              </div>

              <button type="submit" class="btn-primary" id="btn-save-evo">Salvar no Histórico</button>
            </form>
          </div>

          <!-- Seção de fotos removida a pedido -->
        </div>
      </div>
    </div>

    
    <!-- TAB: Meus Pacientes (Somente Nutri) -->
    <div id="alunos-tab" class="tab-content">
      <div class="glass-panel">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h2 style="font-size: 1.5rem; color: var(--text-primary); margin: 0;">Meus Pacientes</h2>
          <button id="btn-toggle-add-patient" class="btn-primary" style="margin: 0; width: auto; padding: 0.5rem 1rem; font-size: 0.9rem;">+ Adicionar Novo Paciente</button>
        </div>
        <p style="color: var(--text-secondary); margin-bottom: 1.5rem; font-size: 0.9rem;">Adicione pacientes preenchendo o formulário e clique neles para visualizar e editar o planejamento.</p>
        
        <!-- Modal de formulário movido para o final da página -->

        <div style="margin-bottom: 1rem;">
          <input type="text" id="search-patient-input" placeholder="🔍 Pesquisar paciente por nome..." style="width: 100%; padding: 0.8rem; border-radius: 8px; border: 1px solid var(--border-color); background: rgba(0,0,0,0.2); color: var(--text-primary); outline: none;">
        </div>

        <div id="student-list" style="display: grid; gap: 1rem;">
          <!-- Lista de pacientes injetada aqui -->
        </div>
      </div>
    </div>

    <!-- TAB 5: Assistente IA -->
    <div id="ai-chat-tab" class="tab-content">
      <div class="glass-panel" style="display: flex; flex-direction: column; height: 600px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h2 style="font-size: 1.5rem; color: #c471ed; display: flex; align-items: center; gap: 0.5rem;">
            ✨ NutriBot
          </h2>
          <div style="display: flex; gap: 0.5rem; align-items: center;">
            <!-- Removido o campo de chave da API para ficar hardcoded no código -->
          </div>
        </div>
        
        <div id="chat-messages" style="flex: 1; overflow-y: auto; background: rgba(0,0,0,0.2); border-radius: 12px; padding: 1rem; display: flex; flex-direction: column; gap: 1rem; border: 1px solid rgba(255,255,255,0.05); margin-bottom: 1rem;">
          <div class="chat-message bot" style="background: rgba(196, 113, 237, 0.1); border-left: 3px solid #c471ed; padding: 1rem; border-radius: 0 12px 12px 12px; align-self: flex-start; max-width: 80%;">
            <strong>NutriBot:</strong> Olá! Eu sou seu assistente nutricional inteligente. Como posso ajudar com sua dieta hoje?
          </div>
        </div>

        <div style="display: flex; gap: 0.5rem; align-items: stretch;">
          <textarea id="chat-input" placeholder="Ex: Comi cuscuz com 5 ovos no café..." style="flex: 1; padding: 0.8rem; border-radius: 12px; border: 1px solid var(--border-color); background: rgba(0,0,0,0.5); color: #ffffff; font-family: inherit; font-size: 1rem; resize: none; height: 60px; outline: none;"></textarea>
          <button id="btn-mic-chat" class="btn-primary" style="margin: 0; padding: 0 0.8rem; background: rgba(255,255,255,0.1); border-radius: 12px; font-size: 1.2rem; width: auto;" title="Falar">🎤</button>
          <button id="btn-send-chat" class="btn-primary" style="margin: 0; padding: 0 1rem; background: linear-gradient(135deg, #f64f59, #c471ed); border-radius: 12px; font-size: 1rem; width: auto; font-weight: bold;">Enviar</button>
        </div>
      </div>
    </div>
  </div>

  <!-- TAB: Painel Admin -->
  <div id="admin-tab" class="tab-content">
    <div class="glass-panel">
      <h2 style="font-size: 1.5rem; color: #f64f59; margin-bottom: 1rem;">⚙️ Painel de Administração</h2>
      <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Gerencie as assinaturas manuais dos usuários.</p>
      <div id="admin-users-list" style="display: grid; gap: 1rem;">
        <!-- Lista de usuários injetada aqui -->
      </div>
    </div>
  </div>
  
  <!-- Modal Relatório Completo -->
  <div class="modal-overlay" id="report-modal">
    <div class="modal-content" style="max-height: 90vh; overflow-y: auto;">
      <div class="modal-header">
        <h3 class="modal-title" style="color: var(--accent-color);">Relatório Nutricional Completo</h3>
        <button type="button" class="btn-close" id="btn-close-report">&times;</button>
      </div>
      <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1.5rem; text-align: center;">Valores consumidos hoje versus suas metas diárias (baseadas no seu peso, gênero e calorias alvo).</p>
      
      <div id="report-content" style="display: flex; flex-direction: column; gap: 0.8rem;">
        <!-- Injetado via JS -->
      </div>
    </div>
  </div>

  <!-- Modal Adicionar Paciente -->
  <div class="modal-overlay" id="add-student-modal">
    <div class="modal-content">
      <div class="modal-header">
        <h3 class="modal-title" style="color: var(--accent-color);">Adicionar Novo Paciente</h3>
        <button type="button" class="btn-close" id="btn-close-add-student">&times;</button>
      </div>
      <form id="add-student-form" style="display: flex; flex-direction: column; gap: 0.8rem; margin-top: 1rem;">
        <input type="text" id="student-name-input" placeholder="Nome do paciente..." required style="padding: 0.8rem; border-radius: 8px; border: 1px solid var(--border-color); background: rgba(0,0,0,0.3); color: white; outline: none;">
        <input type="text" id="student-dob-input" placeholder="Data de Nasc. (Ex: 15/08/1990)" required style="padding: 0.8rem; border-radius: 8px; border: 1px solid var(--border-color); background: rgba(0,0,0,0.3); color: white; outline: none;">
        <input type="tel" id="student-phone-input" placeholder="Telefone do paciente..." required style="padding: 0.8rem; border-radius: 8px; border: 1px solid var(--border-color); background: rgba(0,0,0,0.3); color: white; outline: none;">
        <button type="submit" class="btn-primary" style="margin: 0; width: 100%; padding: 0.8rem 1.5rem;">Salvar Paciente</button>
      </form>
    </div>
  </div>

  <!-- Modal Adicionar Alimento -->
  <div class="modal-overlay" id="food-modal">
    <div class="modal-content" style="max-height: 90vh; overflow-y: auto;">
      <div class="modal-header">
        <h3 class="modal-title" id="modal-meal-title">Adicionar Alimento</h3>
        <button type="button" class="btn-close" id="btn-close-modal">&times;</button>
      </div>
      <form id="food-form">
        <input type="hidden" id="food-meal-id">

        <!-- Tabs inside modal for IA vs Manual -->
        <div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
          <button type="button" class="gender-btn active" id="btn-modal-manual" style="flex: 1; font-size: 0.9rem;">Busca Manual</button>
          <button type="button" class="gender-btn" id="btn-modal-ia" style="flex: 1; font-size: 0.9rem; border-color: #c471ed; color: #c471ed;">Mágica IA ✨</button>
        </div>

        <!-- MANUAL SECTION -->
        <div id="modal-section-manual">
          <div class="form-group" style="position: relative;">
            <label for="food-name">Buscar Alimento</label>
            <input type="text" id="food-name" placeholder="Digite para buscar ou insira manualmente..." autocomplete="off">
            <div id="autocomplete-results" class="autocomplete-dropdown"></div>
          </div>
          <div class="form-group">
            <label for="food-weight" style="color: var(--accent-color);">Quantidade (gramas)</label>
            <input type="number" id="food-weight" placeholder="100" min="1" step="1" value="100">
          </div>
        </div>

        <!-- IA SECTION -->
        <div id="modal-section-ia" style="display: none; margin-bottom: 1rem;">
          <label style="color: #c471ed; margin-bottom: 0.5rem; display: block; font-size: 0.9rem;">O que você comeu?</label>
          <div style="display: flex; gap: 0.5rem;">
            <textarea id="food-ia-input" placeholder="Ex: Comi 2 fatias de pão integral com 2 ovos mexidos e café com leite..." style="flex: 1; height: 80px; padding: 0.8rem; border-radius: 8px; border: 1px solid var(--border-color); background: rgba(0,0,0,0.3); color: white; resize: none; font-family: inherit; font-size: 0.9rem;"></textarea>
            <button type="button" id="btn-mic-ia" class="btn-primary" style="margin: 0; padding: 0 0.8rem; background: rgba(255,255,255,0.1); font-size: 1.2rem; width: auto;" title="Falar">🎤</button>
          </div>
          <button type="button" id="btn-process-ia" class="btn-primary" style="width: 100%; margin-top: 0.5rem; background: #c471ed; font-size: 0.9rem;">✨ Calcular com IA</button>
          <p id="ia-loading-text" style="display: none; text-align: center; color: var(--text-secondary); font-size: 0.8rem; margin-top: 0.5rem;">A IA está analisando sua refeição...</p>
        </div>

        <details open style="margin-bottom: 1rem; border: 1px solid var(--border-color); border-radius: 8px; padding: 0.5rem; background: rgba(0,0,0,0.2);">
          <summary style="font-weight: 600; cursor: pointer; color: var(--text-primary); padding: 0.5rem; outline: none;">🔥 Macronutrientes Principais</summary>
          <div class="form-row" style="margin-top: 0.5rem;">
            <div class="form-group">
              <label for="food-c" style="color: var(--color-carb);">Carbo (g)</label>
              <input type="number" id="food-c" placeholder="0" min="0" step="any" required>
            </div>
            <div class="form-group">
              <label for="food-p" style="color: var(--color-prot);">Prot (g)</label>
              <input type="number" id="food-p" placeholder="0" min="0" step="any" required>
            </div>
            <div class="form-group">
              <label for="food-f" style="color: var(--color-fat);">Gord (g)</label>
              <input type="number" id="food-f" placeholder="0" min="0" step="any" required>
            </div>
          </div>
        </details>

        <details style="margin-bottom: 1rem; border: 1px solid var(--border-color); border-radius: 8px; padding: 0.5rem; background: rgba(0,0,0,0.2);">
          <summary style="font-weight: 600; cursor: pointer; color: var(--text-secondary); padding: 0.5rem; outline: none;">🥑 Detalhes de Carboidratos e Gorduras</summary>
          <div class="form-row" style="margin-top: 0.5rem;">
            <div class="form-group"><label>Fibras (g)</label><input type="number" id="food-fiber" placeholder="0" min="0" step="any"></div>
            <div class="form-group"><label>Açúcar (g)</label><input type="number" id="food-sugar" placeholder="0" min="0" step="any"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>G. Saturada (g)</label><input type="number" id="food-satFat" placeholder="0" min="0" step="any"></div>
            <div class="form-group"><label>G. Trans (g)</label><input type="number" id="food-transFat" placeholder="0" min="0" step="any"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>G. Mono (g)</label><input type="number" id="food-monoFat" placeholder="0" min="0" step="any"></div>
            <div class="form-group"><label>G. Poli (g)</label><input type="number" id="food-polyFat" placeholder="0" min="0" step="any"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Colesterol (mg)</label><input type="number" id="food-cholesterol" placeholder="0" min="0" step="1"></div>
            <div class="form-group"><label>Ômega 3 (g)</label><input type="number" id="food-omega3" placeholder="0" min="0" step="any"></div>
          </div>
        </details>

        <details style="margin-bottom: 1rem; border: 1px solid var(--border-color); border-radius: 8px; padding: 0.5rem; background: rgba(0,0,0,0.2);">
          <summary style="font-weight: 600; cursor: pointer; color: var(--text-secondary); padding: 0.5rem; outline: none;">🥦 Vitaminas e Minerais</summary>
          <div class="form-row" style="margin-top: 0.5rem;">
            <div class="form-group"><label>Sódio (mg)</label><input type="number" id="food-sodium" placeholder="0" min="0" step="1"></div>
            <div class="form-group"><label>Potássio (mg)</label><input type="number" id="food-potassium" placeholder="0" min="0" step="1"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Cálcio (mg)</label><input type="number" id="food-calcium" placeholder="0" min="0" step="1"></div>
            <div class="form-group"><label>Ferro (mg)</label><input type="number" id="food-iron" placeholder="0" min="0" step="any"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Vit. A (mcg)</label><input type="number" id="food-vitA" placeholder="0" min="0" step="1"></div>
            <div class="form-group"><label>Vit. C (mg)</label><input type="number" id="food-vitC" placeholder="0" min="0" step="any"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Vit. D (mcg)</label><input type="number" id="food-vitD" placeholder="0" min="0" step="any"></div>
          </div>
        </details>
        <div class="form-group" style="text-align: center; margin-bottom: 1.5rem;">
          <span style="font-size: 0.9rem; color: var(--text-secondary);">Calorias: </span>
          <strong id="food-cals-display" style="font-size: 1.5rem; color: var(--text-primary);">0 kcal</strong>
        </div>
        <button type="submit" class="btn-primary">Adicionar ao Prato</button>
      </form>
    </div>
  </div>

      </div>
    </div>
  </div>

  
  <!-- Modal Criar Alimento Personalizado -->
  <div class="modal-overlay" id="custom-food-modal">
    <div class="modal-content" style="max-height: 90vh; overflow-y: auto; border: 2px solid var(--accent-color);">
      <div class="modal-header">
        <h3 class="modal-title">Criar Alimento Personalizado</h3>
        <button type="button" class="btn-close" id="btn-close-custom-food">&times;</button>
      </div>
      <form id="custom-food-form">
        <div class="form-group">
          <label for="cf-name">Nome do Alimento</label>
          <input type="text" id="cf-name" placeholder="Ex: Whey Protein, Biscoito..." required autocomplete="off">
        </div>
        <div class="form-group">
          <label for="cf-weight" style="color: var(--accent-color);">Porção de Referência (g ou ml)</label>
          <input type="number" id="cf-weight" placeholder="Ex: 30" min="1" step="1" required>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label for="cf-c" style="color: var(--color-carb);">Carbo (g)</label>
            <input type="number" id="cf-c" placeholder="0" min="0" step="any" required>
          </div>
          <div class="form-group">
            <label for="cf-p" style="color: var(--color-prot);">Prot (g)</label>
            <input type="number" id="cf-p" placeholder="0" min="0" step="any" required>
          </div>
          <div class="form-group">
            <label for="cf-f" style="color: var(--color-fat);">Gord (g)</label>
            <input type="number" id="cf-f" placeholder="0" min="0" step="any" required>
          </div>
        </div>
        <button type="submit" class="btn-primary" style="background: var(--accent-color);">Salvar Alimento</button>
      </form>
    </div>
  </div>

  <!-- Modal de Perfil -->
  <div class="modal-overlay" id="profile-modal">
    <div class="modal-content" style="max-height: 90vh; overflow-y: auto;">
      <div class="modal-header">
        <h3 class="modal-title">Meu Perfil</h3>
        <button type="button" class="btn-close" id="btn-close-profile">&times;</button>
      </div>
      <form id="profile-form">
        <div style="text-align: center; margin-bottom: 1.5rem;">
          <label style="color: var(--text-secondary); margin-bottom: 0.5rem; display: block;">Foto de Perfil</label>
          <div class="avatar-presets">
             <img src="https://ui-avatars.com/api/?name=User&background=7f5af0&color=fff" class="avatar-preset" data-src="https://ui-avatars.com/api/?name=User&background=7f5af0&color=fff">
             <img src="https://ui-avatars.com/api/?name=N&background=2cb67d&color=fff" class="avatar-preset" data-src="https://ui-avatars.com/api/?name=N&background=2cb67d&color=fff">
             <img src="https://ui-avatars.com/api/?name=P&background=ef476f&color=fff" class="avatar-preset" data-src="https://ui-avatars.com/api/?name=P&background=ef476f&color=fff">
             <img src="https://ui-avatars.com/api/?name=A&background=118ab2&color=fff" class="avatar-preset" data-src="https://ui-avatars.com/api/?name=A&background=118ab2&color=fff">
          </div>
          <p style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.5rem;">Ou envie uma foto personalizada:</p>
          <input type="file" id="custom-avatar-upload" accept="image/*" style="display: none;">
          <button type="button" class="btn-primary" id="btn-upload-avatar" style="background: rgba(255,255,255,0.1); padding: 0.5rem; font-size: 0.9rem; margin-top:0;">📁 Escolher Foto</button>
          
          <div style="margin-top: 1rem;">
             <img id="profile-modal-preview" src="https://ui-avatars.com/api/?name=User&background=7f5af0&color=fff" style="width: 80px; height: 80px; border-radius: 50%; border: 2px solid var(--accent-color); object-fit: cover;">
          </div>
        </div>

        <div style="background: rgba(196, 113, 237, 0.1); border: 1px solid rgba(196, 113, 237, 0.3); border-radius: 8px; padding: 1rem; margin-bottom: 1.5rem; text-align: center;">
          <h4 style="color: #c471ed; margin-bottom: 0.5rem;">Seu Plano Atual</h4>
          <p id="prof-plan-display" style="font-size: 1.2rem; font-weight: bold; color: var(--text-primary); margin-bottom: 0.5rem;">Plano Gratuito</p>
          <p id="prof-plan-expiration" style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 1rem;"></p>
          
          <div style="display: flex; flex-direction: column; gap: 0.5rem; max-width: 300px; margin: 0 auto;">
            <button type="button" id="btn-select-plan-free" class="btn-primary" style="background: transparent; border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.5rem; font-size: 0.9rem;">Voltar para o Plano Gratuito</button>
            <button type="button" id="btn-select-plan-premium" class="btn-primary" style="background: var(--accent-color); padding: 0.5rem; font-size: 0.9rem;">Assinar Premium (30 Dias)</button>
            <button type="button" id="btn-select-plan-pro" class="btn-primary" style="background: linear-gradient(135deg, #f64f59, #c471ed); padding: 0.5rem; font-size: 0.9rem;">Assinar Nutri Pro (30 Dias)</button>
            <button type="button" id="btn-simulate-expiration" class="btn-primary" style="background: transparent; border: 1px dashed var(--warning-color); color: var(--warning-color); padding: 0.5rem; font-size: 0.8rem; margin-top: 1rem;">🔧 Testar Expiração Imediata</button>
          </div>
        </div>

        <div class="form-group">
          <label for="prof-name">Nome Completo</label>
          <input type="text" id="prof-name" placeholder="Ex: João Silva">
        </div>
        <div class="form-group">
          <label for="prof-birth">Data de Nascimento</label>
          <input type="date" id="prof-birth">
        </div>
        <div class="form-row">
          <div class="form-group">
             <label for="prof-age">Idade</label>
             <input type="number" id="prof-age" placeholder="Ex: 30" min="1">
          </div>
          <div class="form-group">
             <label>Gênero</label>
             <select id="prof-gender">
               <option value="male">Masculino</option>
               <option value="female">Feminino</option>
             </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label for="prof-weight">Peso Atual (kg)</label>
            <input type="number" id="prof-weight" step="any" placeholder="Ex: 70.5">
          </div>
          <div class="form-group">
            <label for="prof-height">Altura (cm)</label>
            <input type="number" id="prof-height" placeholder="Ex: 175">
          </div>
        </div>

        <div class="form-group" style="margin-top: 1.5rem; border-top: 1px solid var(--border-color); padding-top: 1.5rem;">
          <label for="prof-theme">Tema Visual</label>
          <select id="prof-theme">
            <option value="dark">🌙 Escuro (Padrão)</option>
            <option value="light">☀️ Claro</option>
          </select>
        </div>
        <div style="display: flex; gap: 1rem; margin-top: 1rem;">
          <button type="submit" class="btn-primary" style="background: var(--success-color); flex: 1; margin: 0;">Salvar Perfil</button>
          <button type="button" id="btn-delete-account" class="btn-primary" style="background: transparent; border: 1px solid var(--warning-color); color: var(--warning-color); flex: 1; margin: 0;">Excluir Conta</button>
        </div>
      </form>
    </div>
  </div>
\n  <!-- Modal de Pagamento -->
  <div class="modal-overlay" id="payment-modal">
    <div class="modal-content" style="max-height: 90vh; overflow-y: auto; text-align: center;">
      <div class="modal-header">
        <h3 class="modal-title" style="color: var(--accent-color);" id="payment-title">Assinar Plano</h3>
        <button type="button" class="btn-close" id="btn-close-payment">&times;</button>
      </div>
      <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1.5rem;">Escolha a forma de pagamento abaixo. Após o pagamento, envie o comprovante no WhatsApp para liberação imediata.</p>
      
      <!-- Banner de Teste Grátis -->
      <div id="trial-banner" style="display: none; background: linear-gradient(135deg, #c471ed, #f64f59); padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem; color: white;">
        <h4 style="margin: 0 0 0.5rem 0; color: white;">🎉 Você ganhou 7 Dias Grátis!</h4>
        <p style="margin: 0 0 1rem 0; font-size: 0.9rem;">Teste todas as ferramentas VIP agora mesmo. Sem compromisso.</p>
        <button type="button" id="btn-start-trial" style="background: white; color: #f64f59; border: none; padding: 0.8rem 1rem; border-radius: 8px; font-weight: bold; font-size: 1rem; cursor: pointer; width: 100%;">Ativar meus 7 Dias Grátis</button>
      </div>
      
      <div style="display: flex; gap: 1rem; margin-bottom: 1.5rem; justify-content: center;">
        <button type="button" class="btn-primary active" id="btn-pay-pix" style="width: 150px; background: var(--accent-color);">PIX</button>
        <button type="button" class="btn-primary" id="btn-pay-card" style="width: 150px; background: rgba(255,255,255,0.1);">Cartão de Crédito</button>
      </div>

      <!-- Area PIX -->
      <div id="payment-area-pix">
        <div style="background: rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem; display: inline-block;">
          <img id="pix-qr-img" src="" alt="QR Code PIX" style="width: 200px; height: 200px; border-radius: 8px;">
        </div>

        <div class="form-group" style="text-align: left;">
          <label>Chave PIX (Copia e Cola)</label>
          <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
            <input type="text" id="pix-key-input" value="" readonly style="flex: 1; padding: 0.8rem; border-radius: 8px; border: 1px solid var(--border-color); background: rgba(0,0,0,0.3); color: var(--text-primary);">
            <button type="button" id="btn-copy-pix" class="btn-primary" style="margin: 0; width: auto; padding: 0 1rem; font-size: 0.9rem;">Copiar</button>
          </div>
          <p style="color: var(--text-secondary); font-size: 0.85rem; text-align: center; margin-bottom: 1rem;">Recebedor: <strong id="pix-name-display"></strong></p>
        </div>
      </div>

      <!-- Area Cartão -->
      <div id="payment-area-card" style="display: none;">
        <p style="color: var(--text-primary); margin-bottom: 1.5rem;">Clique no botão abaixo para ir para a página segura de pagamento via cartão.</p>
        <a href="#" id="link-pay-card" target="_blank" class="btn-primary" style="background: linear-gradient(135deg, #f64f59, #c471ed); text-decoration: none; display: inline-block; width: 100%; margin-bottom: 1rem;">Ir para o Pagamento (Cartão)</a>
      </div>

      <button type="button" id="btn-send-whatsapp" class="btn-primary" style="background: #25D366; color: white;">Enviar Comprovante (WhatsApp)</button>
    </div>
  </div>

  <!-- Modal de Login/Cadastro -->
  <div class="login-overlay active" id="login-overlay">
    <div class="glass-panel" style="width: 90%; max-width: 400px; text-align: center; padding: 2.5rem;">
      <div style="text-align: left; margin-bottom: 1.5rem;">
        <button type="button" id="btn-back-landing" style="background: none; border: none; color: var(--text-secondary); cursor: pointer; font-size: 0.9rem; padding: 0;">← Voltar para o site</button>
      </div>
      <h2 style="font-size: 2rem; margin-bottom: 0.5rem; color: var(--text-primary);" id="auth-title">Entrar</h2>
      <p style="color: var(--text-secondary); margin-bottom: 1.5rem;" id="auth-subtitle">Acesse para salvar seus dados localmente.</p>
      
      <div style="display: flex; gap: 1rem; margin-bottom: 1.5rem; background: rgba(255,255,255,0.03); padding: 0.3rem; border-radius: 12px;">
        <button type="button" class="gender-btn active" id="btn-show-login" style="flex: 1; padding: 0.5rem; border-radius: 8px;">Login</button>
        <button type="button" class="gender-btn" id="btn-show-register" style="flex: 1; padding: 0.5rem; border-radius: 8px;">Cadastrar</button>
      </div>

      <!-- Form Login -->
      <form id="login-form">
        <div class="form-group" style="text-align: left;">
          <label for="login-email">E-mail</label>
          <input type="email" id="login-email" placeholder="seu@email.com" required autocomplete="email">
        </div>
        <div class="form-group" style="text-align: left;">
          <label for="login-password">Senha</label>
          <div class="password-wrapper">
            <input type="password" id="login-password" placeholder="••••••••" required>
            <button type="button" class="password-toggle-btn" onclick="togglePasswordVisibility('login-password', this)" title="Mostrar senha">👁️</button>
          </div>
        </div>
        <div style="text-align: right; margin-bottom: 1rem;">
          <a href="#" id="btn-forgot-password" style="color: var(--accent-color); font-size: 0.85rem; text-decoration: none;">Esqueci minha senha</a>
        </div>
        <p id="login-error" style="color: var(--warning-color); font-size: 0.9rem; margin-bottom: 1rem; display: none;">Credenciais inválidas.</p>
        <button type="submit" class="btn-primary">Entrar</button>
      </form>

      <!-- Form Forgot Password -->
      <form id="forgot-password-form" style="display: none;">
        <p style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 1rem; text-align: left;">Digite seu e-mail abaixo e enviaremos um link para você redefinir sua senha.</p>
        <div class="form-group" style="text-align: left;">
          <label for="forgot-email">E-mail</label>
          <input type="email" id="forgot-email" placeholder="seu@email.com" required>
        </div>
        <p id="forgot-msg" style="color: var(--success-color); font-size: 0.9rem; margin-bottom: 1rem; display: none;">Link de recuperação enviado!</p>
        <p id="forgot-error" style="color: var(--warning-color); font-size: 0.9rem; margin-bottom: 1rem; display: none;">Erro ao enviar e-mail.</p>
        <button type="submit" class="btn-primary" style="background: var(--accent-color); margin-bottom: 0.5rem;">Enviar E-mail</button>
        <button type="button" class="btn-primary" id="btn-back-login" style="background: transparent; border: 1px solid var(--text-secondary); color: var(--text-secondary);">Voltar ao Login</button>
      </form>

      <!-- Form Register -->
      <form id="register-form" style="display: none;">
        
        <div class="form-group" style="text-align: left;">
          <label for="reg-name">Nome Completo</label>
          <input type="text" id="reg-name" placeholder="Ex: João Silva" required>
        </div>
        <div class="form-group" style="text-align: left;">
          <label for="reg-cpf">CPF</label>
          <input type="text" id="reg-cpf" placeholder="000.000.000-00" required maxlength="14">
        </div>
        <div class="form-group" style="text-align: left;">
          <label for="reg-email">E-mail</label>
          <input type="email" id="reg-email" placeholder="seu@email.com" required>
        </div>
        <div class="form-group" style="text-align: left;">
          <label for="reg-password">Senha</label>
          <div class="password-wrapper">
            <input type="password" id="reg-password" placeholder="••••••••" required minlength="4">
            <button type="button" class="password-toggle-btn" onclick="togglePasswordVisibility('reg-password', this)" title="Mostrar senha">👁️</button>
          </div>
        </div>
        <div class="form-group" style="text-align: left; display: flex; align-items: center; gap: 0.5rem; margin-top: 1rem; margin-bottom: 0.5rem;">
          <input type="checkbox" id="reg-privacy" required style="width: auto; margin: 0; cursor: pointer;">
          <label for="reg-privacy" style="margin: 0; font-size: 0.9rem; cursor: pointer; color: var(--text-secondary);">
            Eu li e aceito a <a href="#" id="link-privacy" style="color: var(--accent-color); text-decoration: underline;">Política de Privacidade</a>
          </label>
        </div>
        <p id="reg-error" style="color: var(--warning-color); font-size: 0.9rem; margin-bottom: 1rem; display: none;">Este e-mail já está cadastrado.</p>
        <button type="submit" class="btn-primary" style="background: var(--success-color);">Criar Conta</button>
      </form>
    </div>
  </div>

  <!-- Privacy Policy Modal -->
  <div class="login-overlay" id="privacy-overlay" style="display: none; z-index: 10001; background: rgba(0,0,0,0.85); position: fixed; inset: 0; justify-content: center; align-items: center; padding: 1rem;">
    <div class="glass-panel" style="max-width: 600px; width: 100%; max-height: 80vh; overflow-y: auto; padding: 2rem; position: relative;">
      <h2 style="font-size: 1.5rem; margin-bottom: 1rem; color: var(--accent-color);">Política de Privacidade</h2>
      <div style="color: var(--text-secondary); font-size: 0.95rem; line-height: 1.5; margin-bottom: 1.5rem; text-align: left;">
        <p style="margin-bottom: 0.8rem;">Bem-vindo ao NUTRIX! Sua privacidade é muito importante para nós. Esta Política de Privacidade explica como coletamos, usamos e protegemos suas informações.</p>
        
        <h3 style="color: var(--text-primary); font-size: 1.1rem; margin-top: 1.2rem; margin-bottom: 0.5rem;">1. Coleta de Dados</h3>
        <p style="margin-bottom: 0.8rem;">Coletamos os dados necessários para o funcionamento do aplicativo, como seu e-mail de acesso, nome, medidas físicas (peso, altura, idade) e os registros de dieta e metas que você insere.</p>
        
        <h3 style="color: var(--text-primary); font-size: 1.1rem; margin-top: 1.2rem; margin-bottom: 0.5rem;">2. Uso das Informações</h3>
        <p style="margin-bottom: 0.8rem;">Utilizamos seus dados exclusivamente para:
          <ul style="margin-left: 1.5rem; margin-bottom: 0.8rem; list-style-type: disc;">
            <li>Calcular sua Taxa Metabólica Basal (TMB).</li>
            <li>Planejar suas metas de macronutrientes.</li>
            <li>Acompanhar sua evolução.</li>
            <li>Fornecer interação com a IA Nutri.</li>
          </ul>
        </p>
        
        <h3 style="color: var(--text-primary); font-size: 1.1rem; margin-top: 1.2rem; margin-bottom: 0.5rem;">3. Armazenamento e Segurança</h3>
        <p style="margin-bottom: 0.8rem;">Todos os seus dados são armazenados de forma segura utilizando a infraestrutura do Firebase (Google), garantindo a proteção das suas credenciais e informações pessoais. As senhas são criptografadas e não temos acesso a elas.</p>
        
        <h3 style="color: var(--text-primary); font-size: 1.1rem; margin-top: 1.2rem; margin-bottom: 0.5rem;">4. Compartilhamento</h3>
        <p style="margin-bottom: 0.8rem;">O NUTRIX não compartilha, vende ou divulga seus dados pessoais para terceiros, seja para marketing ou qualquer outra finalidade comercial externa.</p>
      </div>
      <button type="button" class="btn-primary" id="btn-close-privacy" style="background: var(--accent-color); margin-top: 0;">Compreendido</button>
    </div>
  </div>
`;

// ==========================================
// GLOBALS & STATE
// ==========================================
let globalTDEE = 0;

let macrosPercents = {
  c: 40,
  p: 30,
  f: 30
};

let macrosGrams = { c: 0, p: 0, f: 0 };

let mealsData = [
  { id: 'cafe', title: 'Café da Manhã', foods: [] },
  { id: 'almoco', title: 'Almoço', foods: [] },
  { id: 'lanche', title: 'Lanche', foods: [] },
  { id: 'jantar', title: 'Jantar', foods: [] },
  { id: 'ceia', title: 'Ceia', foods: [] }
];

let evolutionHistory = [];
let chartInstance = null;
let macrosChartInstance = null;
let waterConsumed = 0;
function getLocalDate() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
let currentDate = getLocalDate();

// ==========================================
// LOGIN & INITIALIZATION
// ==========================================

let currentUser = null;
let currentViewUser = null;
let currentUserRole = 'patient';
let allUsers = {}; // We'll keep a local cache of the current user's data

function saveToLocally(field, data) {
  const targetUser = currentViewUser || currentUser;
  if (!targetUser) return;
  if (!allUsers[targetUser]) allUsers[targetUser] = {};
  allUsers[targetUser][field] = data;
  // Also save to Firestore
  setDoc(doc(db, 'users', targetUser), { [field]: data }, { merge: true }).catch(err => console.error("Erro ao salvar no Firestore", err));
}

const loginOverlay = document.getElementById('login-overlay');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const btnShowLogin = document.getElementById('btn-show-login');
const btnShowRegister = document.getElementById('btn-show-register');
const authTitle = document.getElementById('auth-title');
const forgotPasswordForm = document.getElementById('forgot-password-form');
const btnForgotPassword = document.getElementById('btn-forgot-password');
const btnBackLogin = document.getElementById('btn-back-login');
const btnLogout = document.getElementById('btn-logout');
const btnResetData = document.getElementById('btn-reset-data');
const mainApp = document.getElementById('main-app');

btnResetData.addEventListener('click', () => {
  if (confirm("Tem certeza que deseja apagar os dados de dieta, água, macros e evolução deste perfil? Esta ação não pode ser desfeita.")) {
    const targetUser = currentViewUser || currentUser;
    if (allUsers[targetUser]) {
      const ud = allUsers[targetUser];
      ud.dailyLogs = {};
      ud.evolution = [];
      ud.macros = null;
      if (ud.profile) {
        ud.profile.age = '';
        ud.profile.weight = '';
        ud.profile.height = '';
        ud.profile.bodyfat = '';
        ud.profile.activity = '1.2';
      }

      setDoc(doc(db, 'users', targetUser), ud).then(() => {
        alert("Dados zerados com sucesso!");
        loadUserData(ud);
        document.querySelector('[data-tab="calc-tab"]').click();
      }).catch(err => {
        console.error("Erro ao zerar dados:", err);
        alert("Erro ao zerar os dados.");
      });
    }
  }
});
const userEmailDisplay = document.getElementById('user-email-display');
const userRoleDisplay = document.getElementById('user-role-display');

function updateRoleBadge() {
  if (!userRoleDisplay) return;
  if (currentViewUser) {
    userRoleDisplay.textContent = 'Aluno';
    userRoleDisplay.style.background = 'rgba(44, 182, 125, 0.2)';
    userRoleDisplay.style.color = '#2cb67d';
  } else if (currentUserRole === 'nutritionist') {
    userRoleDisplay.textContent = 'Nutricionista';
    userRoleDisplay.style.background = 'rgba(196, 113, 237, 0.2)';
    userRoleDisplay.style.color = '#c471ed';
  } else {
    userRoleDisplay.textContent = 'Usuário Comum';
    userRoleDisplay.style.background = 'rgba(127, 90, 240, 0.2)';
    userRoleDisplay.style.color = '#7f5af0';
  }
}

btnForgotPassword.addEventListener('click', (e) => {
  e.preventDefault();
  loginForm.style.display = 'none';
  registerForm.style.display = 'none';
  forgotPasswordForm.style.display = 'block';
  authTitle.textContent = 'Recuperar Senha';
});

btnBackLogin.addEventListener('click', () => {
  forgotPasswordForm.style.display = 'none';
  loginForm.style.display = 'block';
  authTitle.textContent = 'Entrar';
});

forgotPasswordForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('forgot-email').value.trim();
  const errorEl = document.getElementById('forgot-error');
  const msgEl = document.getElementById('forgot-msg');

  errorEl.style.display = 'none';
  msgEl.style.display = 'none';

  if (!email) {
    errorEl.textContent = "Por favor, digite um e-mail válido.";
    errorEl.style.display = 'block';
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    msgEl.textContent = "Link de recuperação enviado! Verifique também sua caixa de spam.";
    msgEl.style.display = 'block';
  } catch (error) {
    console.error("Erro ao resetar senha", error);
    if (error.code === 'auth/user-not-found') {
      errorEl.textContent = "Nenhuma conta encontrada com este e-mail.";
    } else if (error.code === 'auth/invalid-email') {
      errorEl.textContent = "O formato do e-mail é inválido.";
    } else {
      errorEl.textContent = "Erro: " + error.message;
    }
    errorEl.style.display = 'block';
  }
});

btnShowLogin.addEventListener('click', () => {
  btnShowLogin.classList.add('active');
  btnShowRegister.classList.remove('active');
  loginForm.style.display = 'block';
  registerForm.style.display = 'none';
  forgotPasswordForm.style.display = 'none';
  authTitle.textContent = 'Entrar';
});

btnShowRegister.addEventListener('click', () => {
  btnShowRegister.classList.add('active');
  btnShowLogin.classList.remove('active');
  registerForm.style.display = 'block';
  loginForm.style.display = 'none';
  forgotPasswordForm.style.display = 'none';
  authTitle.textContent = 'Criar Conta';
});

// Privacy Policy Modal Logic
document.getElementById('link-privacy').addEventListener('click', (e) => {
  e.preventDefault();
  document.getElementById('privacy-overlay').style.display = 'flex';
});
document.getElementById('btn-close-privacy').addEventListener('click', () => {
  document.getElementById('privacy-overlay').style.display = 'none';
});

// Funções auxiliares para CPF
function isValidCPF(cpf) {
  cpf = cpf.replace(/[^\d]+/g, '');
  if (cpf == '') return false;
  if (cpf.length != 11 ||
    cpf == "00000000000" ||
    cpf == "11111111111" ||
    cpf == "22222222222" ||
    cpf == "33333333333" ||
    cpf == "44444444444" ||
    cpf == "55555555555" ||
    cpf == "66666666666" ||
    cpf == "77777777777" ||
    cpf == "88888888888" ||
    cpf == "99999999999")
    return false;
  let add = 0;
  for (let i = 0; i < 9; i++)
    add += parseInt(cpf.charAt(i)) * (10 - i);
  let rev = 11 - (add % 11);
  if (rev == 10 || rev == 11)
    rev = 0;
  if (rev != parseInt(cpf.charAt(9)))
    return false;
  add = 0;
  for (let i = 0; i < 10; i++)
    add += parseInt(cpf.charAt(i)) * (11 - i);
  rev = 11 - (add % 11);
  if (rev == 10 || rev == 11)
    rev = 0;
  if (rev != parseInt(cpf.charAt(10)))
    return false;
  return true;
}

// Ouvinte para aplicar máscara visual no CPF
document.addEventListener('input', (e) => {
  if (e.target && e.target.id === 'reg-cpf') {
    let v = e.target.value.replace(/\D/g, "");
    v = v.replace(/(\d{3})(\d)/, "$1.$2");
    v = v.replace(/(\d{3})(\d)/, "$1.$2");
    v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    e.target.value = v;
  }
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const privacyCheck = document.getElementById('reg-privacy');
  if (!privacyCheck.checked) {
    document.getElementById('reg-error').style.display = 'block';
    document.getElementById('reg-error').textContent = "Você deve aceitar a Política de Privacidade para continuar.";
    return;
  }

  const name = document.getElementById('reg-name').value;
  const cpfInput = document.getElementById('reg-cpf').value;
  const email = document.getElementById('reg-email').value;
  const pass = document.getElementById('reg-password').value;
  const role = window.selectedPlanOnLanding === 'pro' ? 'nutritionist' : 'patient';

  if (!isValidCPF(cpfInput)) {
    document.getElementById('reg-error').style.display = 'block';
    document.getElementById('reg-error').textContent = "CPF inválido. Verifique o número digitado.";
    return;
  }

  const cleanCpf = cpfInput.replace(/\D/g, "");

  try {
    // 1. Create the user in Auth first to get permissions to read Firestore
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const user = userCredential.user;

    // 2. Now authenticated, check if CPF already exists in Firestore
    const q = query(collection(db, "users"), where("cpf", "==", cleanCpf));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      // Rollback: delete the auto-created document (if any) and the auth user
      await deleteDoc(doc(db, 'users', email));
      await deleteUser(user);

      document.getElementById('reg-error').style.display = 'block';
      document.getElementById('reg-error').textContent = "Este CPF já está cadastrado em outra conta.";
      return;
    }

    const plan = window.selectedPlanOnLanding || 'free';
    // Save profile data to Firestore
    await setDoc(doc(db, 'users', email), {
      profile: { name, role, plan, cpf: cleanCpf },
      role: role,
      plan: plan,
      cpf: cleanCpf,
      createdAt: new Date().toISOString()
    });

    document.getElementById('reg-error').style.display = 'none';
    // The onAuthStateChanged listener will handle login
  } catch (error) {
    console.error("Erro no cadastro", error);
    document.getElementById('reg-error').style.display = 'block';
    document.getElementById('reg-error').textContent = error.message;
  }
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const pass = document.getElementById('login-password').value;

  try {
    await signInWithEmailAndPassword(auth, email, pass);
    document.getElementById('login-error').style.display = 'none';
    // onAuthStateChanged will handle the rest
  } catch (error) {
    console.error("Erro no login", error);
    document.getElementById('login-error').style.display = 'block';
    document.getElementById('login-error').textContent = "Credenciais inválidas.";
  }
});

btnLogout.addEventListener('click', async () => {
  try {
    await signOut(auth);
    currentUser = null;
    allUsers = {};
    mainApp.style.display = 'none';
    const landingPage = document.getElementById('landing-page');
    if (landingPage) landingPage.style.display = 'block';
    loginOverlay.classList.remove('active');
  } catch (error) {
    console.error("Erro ao sair", error);
  }
});

// Using Firebase Auth state observer instead of manual session init
onAuthStateChanged(auth, async (user) => {
  const landingPage = document.getElementById('landing-page');
  if (user) {
    currentUser = user.email;
    loginOverlay.classList.remove('active');
    if (landingPage) landingPage.style.display = 'none';
    mainApp.style.display = 'block';

    // Fetch user data from Firestore
    const userDocRef = doc(db, 'users', currentUser);

    // Listen for realtime updates
    onSnapshot(userDocRef, async (docSnap) => {
      if (docSnap.exists()) {
        const userData = docSnap.data();
        const isAdmin = (currentUser === window.ADMIN_EMAIL);

        // Check Expiration (ignora se for o Admin)
        if (!isAdmin && userData.planExpiresAt && new Date(userData.planExpiresAt) < new Date()) {
          if (userData.plan !== 'free') {
            await setDoc(userDocRef, { 
              plan: 'free', 
              role: 'patient', 
              planExpiresAt: null,
              profile: { ...userData.profile, plan: 'free', role: 'patient' }
            }, { merge: true });
            alert('Sua assinatura expirou. Seu plano retornou ao Gratuito.');
            return; // onSnapshot will fire again with new data
          }
        }

        // Se for admin, sobrepõe as permissões localmente para ter acesso ilimitado a tudo
        if (isAdmin) {
          userData.plan = 'pro';
          userData.role = 'nutritionist';
        }

        allUsers[currentUser] = userData;

        const p = userData.profile || {};
        userEmailDisplay.textContent = p.name || currentUser;
        currentUserRole = userData.role || p.role || 'patient';
        updateRoleBadge();

        // Show admin tab only for admin email
        const adminTabBtn = document.getElementById('btn-tab-admin');
        if (adminTabBtn) {
          adminTabBtn.style.display = (currentUser === window.ADMIN_EMAIL) ? 'inline-block' : 'none';
        }

        if (currentUserRole === 'nutritionist') {
          document.getElementById('btn-tab-alunos').style.display = 'inline-block';
          // Nutricionista vê todas as abas normalmente
          document.querySelectorAll('.tab-btn:not(#btn-tab-admin)').forEach(btn => btn.style.display = 'inline-block');

          if (!userData.dailyLogs) userData.dailyLogs = {};
          document.getElementById('diet-date-picker').value = currentDate;
          loadUserData(userData);
          loadStudentsList(userData.students || []);
        } else {
          document.getElementById('btn-tab-alunos').style.display = 'none';
          document.querySelectorAll('.tab-btn:not(#btn-tab-admin)').forEach(btn => btn.style.display = 'inline-block');
          document.getElementById('btn-tab-alunos').style.display = 'none';

          if (!userData.dailyLogs) userData.dailyLogs = {};
          document.getElementById('diet-date-picker').value = currentDate;
          loadUserData(userData);
        }
      } else {
        // Doc doesn't exist, create initial structure
        const initialData = { profile: { name: user.email, avatar: `https://ui-avatars.com/api/?name=${user.email.charAt(0)}&background=random&color=fff` } };
        setDoc(userDocRef, initialData);
        allUsers[currentUser] = initialData;
      }
    });

  } else {
    currentUser = null;
    allUsers = {};
    mainApp.style.display = 'none';
    const landingPage = document.getElementById('landing-page');
    if (landingPage) landingPage.style.display = 'block';
    loginOverlay.classList.remove('active');
  }
});

// Landing Page Event Listeners
document.getElementById('btn-landing-entrar')?.addEventListener('click', () => {
  document.getElementById('landing-page').style.display = 'none';
  document.getElementById('login-overlay').classList.add('active');
});
document.getElementById('btn-hero-experimente')?.addEventListener('click', () => {
  document.getElementById('landing-page').style.display = 'none';
  document.getElementById('login-overlay').classList.add('active');
});
document.getElementById('btn-back-landing')?.addEventListener('click', () => {
  document.getElementById('landing-page').style.display = 'block';
  document.getElementById('login-overlay').classList.remove('active');
});

window.selectedPlanOnLanding = 'free';

// Landing Page Subscribe buttons go to Login
document.getElementById('btn-subscribe-premium')?.addEventListener('click', () => {
  window.selectedPlanOnLanding = 'premium';
  document.getElementById('landing-page').style.display = 'none';
  document.getElementById('login-overlay').classList.add('active');
  document.getElementById('btn-show-register').click();
});
document.getElementById('btn-subscribe-pro')?.addEventListener('click', () => {
  window.selectedPlanOnLanding = 'pro';
  document.getElementById('landing-page').style.display = 'none';
  document.getElementById('login-overlay').classList.add('active');
  document.getElementById('btn-show-register').click();
});

// Funções para alterar plano pelo Perfil
const updatePlan = async (newPlan, newRole) => {
  if (!currentUser) return;
  
  let expiresAt = null;
  if (newPlan !== 'free') {
    const date = new Date();
    date.setDate(date.getDate() + 30); // 30 dias de validade
    expiresAt = date.toISOString();
  }

  try {
    const userDocRef = doc(db, 'users', currentUser);
    await setDoc(userDocRef, {
      plan: newPlan,
      role: newRole,
      planExpiresAt: expiresAt,
      profile: { ...(allUsers[currentUser]?.profile || {}), plan: newPlan, role: newRole }
    }, { merge: true });
    
    alert(`Plano atualizado para: ${newPlan.toUpperCase()}`);
  } catch (error) {
    console.error("Erro ao atualizar plano", error);
    alert("Erro ao atualizar o plano.");
  }
};

let pendingPlan = '';
let pendingRole = '';

document.getElementById('btn-select-plan-free')?.addEventListener('click', () => updatePlan('free', 'patient'));
document.getElementById('btn-select-plan-premium')?.addEventListener('click', () => {
  pendingPlan = 'premium';
  pendingRole = 'patient';
  openPaymentModal();
});
document.getElementById('btn-select-plan-pro')?.addEventListener('click', () => {
  pendingPlan = 'pro';
  pendingRole = 'nutritionist';
  openPaymentModal();
});

function openPaymentModal() {
  document.getElementById('profile-modal').classList.remove('active');
  const modal = document.getElementById('payment-modal');
  modal.classList.add('active');
  
  const userData = allUsers[currentUser] || {};
  const trialBanner = document.getElementById('trial-banner');
  if (userData.trialUsed) {
    trialBanner.style.display = 'none';
  } else {
    trialBanner.style.display = 'block';
  }
  
  const isPremium = (pendingPlan === 'premium');
  const price = isPremium ? window.PRICE_PREMIUM : window.PRICE_PRO;
  const pixKey = isPremium ? window.PIX_COPIA_E_COLA_PREMIUM : window.PIX_COPIA_E_COLA_PRO;
  const cardLink = isPremium ? window.CARTAO_LINK_PREMIUM : window.CARTAO_LINK_PRO;
  
  // Update UI with Plan Price
  document.getElementById('payment-title').textContent = `Assinar ${isPremium ? 'Premium' : 'Nutri Pro'} (R$ ${price})`;
  
  // Set PIX data
  const qrImg = document.getElementById('pix-qr-img');
  qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(pixKey)}`;
  document.getElementById('pix-key-input').value = pixKey;
  document.getElementById('pix-name-display').textContent = window.PIX_NAME;
  
  // Set Card Link
  document.getElementById('link-pay-card').href = cardLink;
  document.getElementById('link-pay-card').textContent = `Ir para o Pagamento (R$ ${price})`;
  
  // Reset tabs
  document.getElementById('btn-pay-pix').click();
}

// Payment Modal Tabs
document.getElementById('btn-pay-pix')?.addEventListener('click', () => {
  document.getElementById('btn-pay-pix').style.background = 'var(--accent-color)';
  document.getElementById('btn-pay-card').style.background = 'rgba(255,255,255,0.1)';
  document.getElementById('payment-area-pix').style.display = 'block';
  document.getElementById('payment-area-card').style.display = 'none';
});
document.getElementById('btn-pay-card')?.addEventListener('click', () => {
  document.getElementById('btn-pay-card').style.background = 'var(--accent-color)';
  document.getElementById('btn-pay-pix').style.background = 'rgba(255,255,255,0.1)';
  document.getElementById('payment-area-card').style.display = 'block';
  document.getElementById('payment-area-pix').style.display = 'none';
});

// Payment Modal Close
document.getElementById('btn-close-payment')?.addEventListener('click', () => {
  document.getElementById('payment-modal').classList.remove('active');
});

// Botão Ativar 7 Dias
document.getElementById('btn-start-trial')?.addEventListener('click', async () => {
  const date = new Date();
  date.setDate(date.getDate() + 7); // Adiciona 7 dias
  const expiresAt = date.toISOString();
  const newRole = pendingPlan === 'premium' ? 'patient' : 'nutritionist';
  
  try {
    await setDoc(doc(db, 'users', currentUser), {
      plan: pendingPlan,
      role: newRole,
      planExpiresAt: expiresAt,
      trialUsed: true,
      profile: { ...(allUsers[currentUser]?.profile || {}), plan: pendingPlan, role: newRole }
    }, { merge: true });
    alert(`🎉 7 Dias grátis ativados com sucesso no plano ${pendingPlan === 'premium' ? 'Premium' : 'Nutri Pro'}! Aproveite.`);
    document.getElementById('payment-modal').classList.remove('active');
  } catch (error) {
    console.error(error);
    alert('Erro ao ativar o teste.');
  }
});

// Copy PIX
document.getElementById('btn-copy-pix')?.addEventListener('click', () => {
  const pixInput = document.getElementById('pix-key-input');
  pixInput.select();
  pixInput.setSelectionRange(0, 99999);
  navigator.clipboard.writeText(pixInput.value);
  const btn = document.getElementById('btn-copy-pix');
  const originalText = btn.innerText;
  btn.innerText = 'Copiado!';
  btn.style.background = 'var(--success-color)';
  setTimeout(() => {
    btn.innerText = originalText;
    btn.style.background = '';
  }, 2000);
});

// WhatsApp Send
document.getElementById('btn-send-whatsapp')?.addEventListener('click', () => {
  const msg = `Olá! Acabei de pagar o plano ${pendingPlan.toUpperCase()}. Meu email no app é: ${currentUser}. Segue o comprovante!`;
  const url = `https://wa.me/${window.WHATSAPP_NUM}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
  
  // Exibir mensagem de aguardo após enviar pro WhatsApp
  setTimeout(() => {
    alert("Comprovante enviado! Aguarde o administrador do site confirmar sua solicitação. O seu plano será liberado em breve.");
    document.getElementById('payment-modal').classList.remove('active');
  }, 500);
});

document.getElementById('btn-simulate-expiration')?.addEventListener('click', async () => {
  if (!currentUser) return;
  if (allUsers[currentUser]?.plan === 'free') {
    alert('Você já está no plano gratuito. Assine um plano primeiro para testar a expiração.');
    return;
  }
  
  try {
    const userDocRef = doc(db, 'users', currentUser);
    const date = new Date();
    date.setDate(date.getDate() - 1); // Coloca para ontem
    await setDoc(userDocRef, {
      planExpiresAt: date.toISOString()
    }, { merge: true });
    alert('Data de expiração alterada para o passado! O rebaixamento automático ocorrerá imediatamente na próxima sincronização.');
  } catch (error) {
    console.error(error);
  }
});

// Admin Panel Logic
document.querySelector('[data-tab="admin-tab"]')?.addEventListener('click', async () => {
  if (currentUser !== window.ADMIN_EMAIL) return;
  
  const list = document.getElementById('admin-users-list');
  if (list) list.innerHTML = '<p>Carregando usuários...</p>';
  
  try {
    const q = query(collection(db, 'users'));
    const snapshot = await getDocs(q);
    if (list) list.innerHTML = '';
    
    snapshot.forEach(docSnap => {
      const u = docSnap.data();
      const email = docSnap.id;
      const p = u.profile || {};
      
      const div = document.createElement('div');
      div.style.padding = '1rem';
      div.style.background = 'rgba(255,255,255,0.05)';
      div.style.border = '1px solid var(--border-color)';
      div.style.borderRadius = '8px';
      div.style.display = 'flex';
      div.style.justifyContent = 'space-between';
      div.style.alignItems = 'center';
      
      div.innerHTML = `
        <div>
          <h4 style="margin: 0; color: var(--text-primary);">${p.name || email}</h4>
          <p style="margin: 0; font-size: 0.8rem; color: var(--text-secondary);">${email}</p>
          <p style="margin: 0; font-size: 0.8rem; color: var(--accent-color);">Plano: ${u.plan || 'free'} | Role: ${u.role || 'patient'}</p>
        </div>
        <div style="display: flex; gap: 0.5rem; flex-direction: column;">
          <button class="btn-primary" style="margin: 0; padding: 0.4rem; font-size: 0.8rem; width: 140px; background: var(--accent-color);" onclick="window.adminUpdatePlan('${email}', 'premium', 'patient')">Ativar Premium</button>
          <button class="btn-primary" style="margin: 0; padding: 0.4rem; font-size: 0.8rem; width: 140px; background: linear-gradient(135deg, #f64f59, #c471ed);" onclick="window.adminUpdatePlan('${email}', 'pro', 'nutritionist')">Ativar Pro</button>
        </div>
      `;
      if (list) list.appendChild(div);
    });
  } catch (error) {
    console.error(error);
    if (list) list.innerHTML = '<p style="color: var(--warning-color);">Erro ao carregar usuários. Verifique se as Regras do Firestore permitem que o admin leia todos os documentos.</p>';
  }
});

window.adminUpdatePlan = async (userEmail, newPlan, newRole) => {
  if (!confirm(`Deseja ativar o plano ${newPlan} para ${userEmail}?`)) return;
  
  const date = new Date();
  date.setDate(date.getDate() + 30);
  const expiresAt = date.toISOString();
  
  try {
    await setDoc(doc(db, 'users', userEmail), {
      plan: newPlan,
      role: newRole,
      planExpiresAt: expiresAt,
      profile: { plan: newPlan, role: newRole }
    }, { merge: true });
    alert(`Plano ativado para ${userEmail}!`);
    document.querySelector('[data-tab="admin-tab"]').click(); // recarrega a lista
  } catch (error) {
    console.error(error);
    alert('Erro ao ativar plano.');
  }
};

document.getElementById('diet-date-picker').addEventListener('change', (e) => {
  currentDate = e.target.value;
  if (!currentDate) {
    currentDate = getLocalDate();
    e.target.value = currentDate;
  }
  const targetUser = currentViewUser || currentUser;
  const userData = allUsers[targetUser] || {};
  loadDailyData(userData);
});

function loadDailyData(userData) {
  if (!userData.dailyLogs) userData.dailyLogs = {};
  if (!userData.dailyLogs[currentDate]) {
    userData.dailyLogs[currentDate] = {
      water: 0,
      diet: [
        { id: 'cafe', title: 'Café da Manhã', foods: [] },
        { id: 'almoco', title: 'Almoço', foods: [] },
        { id: 'lanche', title: 'Lanche', foods: [] },
        { id: 'jantar', title: 'Jantar', foods: [] },
        { id: 'ceia', title: 'Ceia', foods: [] }
      ]
    };
  }

  const daily = userData.dailyLogs[currentDate];
  mealsData = daily.diet;
  waterConsumed = daily.water;

  updateDietSummary();
  updateWaterUI();
  renderMeals();
  if (typeof renderGoalsMicrosGrid === 'function') renderGoalsMicrosGrid();
}


function loadUserData(userData) {
  const p = userData.profile || {};

  // Plan checking for Premium features
  const userPlan = p.plan || userData.plan || 'free';
  let isPremiumOrPro = userPlan === 'premium' || userPlan === 'pro';

  // Permitir que o Nutricionista logado use a IA mesmo na aba do aluno (que é free)
  if (currentUser && allUsers[currentUser]) {
    const myProfile = allUsers[currentUser].profile || {};
    const myPlan = myProfile.plan || allUsers[currentUser].plan || 'free';
    if (myPlan === 'premium' || myPlan === 'pro') {
      isPremiumOrPro = true;
    }
  }

  window.isPremiumOrProUser = isPremiumOrPro;

  const aiTabBtn = document.querySelector('.tab-btn[data-tab="ai-chat-tab"]');
  if (aiTabBtn) {
    aiTabBtn.style.display = '';
    aiTabBtn.innerHTML = isPremiumOrPro ? '✨ IA Nutri' : '🔒 IA Nutri';
  }
  const modalIaBtn = document.getElementById('btn-modal-ia');
  if (modalIaBtn) {
    modalIaBtn.style.display = '';
    modalIaBtn.innerHTML = isPremiumOrPro ? 'Mágica IA ✨' : '🔒 Mágica IA';
  }

  // Update plan display in profile
  const planDisplay = document.getElementById('prof-plan-display');
  const planExpiration = document.getElementById('prof-plan-expiration');
  if (planDisplay) {
    if (userPlan === 'premium') planDisplay.textContent = 'Plano Premium';
    else if (userPlan === 'pro') planDisplay.textContent = 'Plano Nutri Pro';
    else planDisplay.textContent = 'Plano Gratuito';
  }
  if (planExpiration) {
    if (userData.planExpiresAt && userPlan !== 'free') {
      const expDate = new Date(userData.planExpiresAt);
      planExpiration.textContent = `Válido até: ${expDate.toLocaleDateString('pt-BR')} às ${expDate.toLocaleTimeString('pt-BR')}`;
    } else {
      planExpiration.textContent = '';
    }
  }

  document.getElementById('name').value = p.name || '';
  currentGender = p.gender || 'male';
  document.querySelectorAll('.gender-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.gender === currentGender);
  });
  document.getElementById('age').value = p.age || '';
  document.getElementById('height').value = p.height || '';
  document.getElementById('weight').value = p.weight || '';
  document.getElementById('bodyfat').value = p.bodyfat || '';
  document.getElementById('activity').value = p.activity || '1.2';
  if (document.getElementById('formula')) {
    document.getElementById('formula').value = p.formula || 'harris';
  }

  if (p.avatar) {
    document.getElementById('header-avatar-img').src = p.avatar;
  } else {
    document.getElementById('header-avatar-img').src = 'https://ui-avatars.com/api/?name=User&background=7f5af0&color=fff';
  }

  if (p.theme) {
    document.documentElement.setAttribute('data-theme', p.theme);
    localStorage.setItem('nutripro_theme', p.theme);
  }

  if (userData.macros) {
    macrosPercents = userData.macros;
  } else {
    macrosPercents = { c: 50, p: 30, f: 20, goalDelta: 0 };
  }
  document.getElementById('input-macro-c').value = macrosPercents.c;
  document.getElementById('input-macro-p').value = macrosPercents.p;
  document.getElementById('input-macro-f').value = macrosPercents.f;
  document.getElementById('weight-goal').value = macrosPercents.goalDelta || 0;

  // Clear evo form when switching users
  const evoForm = document.getElementById('evo-form');
  if (evoForm) {
    evoForm.reset();
    const evoDateInput = document.getElementById('evo-date');
    if (evoDateInput) evoDateInput.value = new Date().toISOString().split('T')[0];
  }

  loadDailyData(userData);


  // Removed photo loading logic

  if (p.age && p.height && p.weight) {
    runCalculator(false, false);
  } else {
    updateMacrosUI();
    updateDietSummary();
    updateWaterUI();
  }

  loadEvolutionData();
  renderChart();
  renderMeals();

  // Mantenha as mensagens do chat a menos que esteja vazio, conforme solicitado
  const chatMessages = document.getElementById('chat-messages');
  if (chatMessages && chatMessages.children.length === 0) {
    chatMessages.innerHTML = `
      <div class="chat-message bot" style="background: rgba(196, 113, 237, 0.1); border-left: 3px solid #c471ed; padding: 1rem; border-radius: 0 12px 12px 12px; align-self: flex-start; max-width: 80%;">
        <strong>NutriBot:</strong> Olá! Eu sou seu assistente nutricional inteligente. Como posso ajudar com sua dieta hoje?
      </div>
    `;
  }
}

function loadEvolutionData() {
  const targetUser = currentViewUser || currentUser;
  const userData = allUsers[targetUser] || {};

  if (userData.evolution) {
    // If the user has evolution data, we use it. We clone it to avoid mutating allUsers directly
    evolutionHistory = [...userData.evolution];
    evolutionHistory.sort((a, b) => a.timestamp - b.timestamp);
  } else {
    // Crucial fix: Reset evolutionHistory if the user has no data yet
    evolutionHistory = [];
  }

  if (evolutionHistory.length > 0) {
    const latest = evolutionHistory[evolutionHistory.length - 1];
    if (latest.weight) document.getElementById('evo-weight').value = latest.weight;
    if (latest.neck) document.getElementById('evo-neck').value = latest.neck;
    if (latest.chest) document.getElementById('evo-chest').value = latest.chest;
    if (latest.waist) document.getElementById('evo-waist').value = latest.waist;
    if (latest.belly) document.getElementById('evo-belly').value = latest.belly;
    if (latest.arm) document.getElementById('evo-arm').value = latest.arm;
    if (latest.thighL) document.getElementById('evo-thigh-l').value = latest.thighL;
    if (latest.thighR) document.getElementById('evo-thigh-r').value = latest.thighR;
    if (latest.calfL) document.getElementById('evo-calf-l').value = latest.calfL;
    if (latest.calfR) document.getElementById('evo-calf-r').value = latest.calfR;

    if (latest.weight) {
      document.getElementById('weight').value = latest.weight;
    }
  } else {
    // Clear inputs so we don't accidentally save with previous user's data
    document.getElementById('evo-weight').value = '';
    document.getElementById('evo-neck').value = '';
    document.getElementById('evo-chest').value = '';
    document.getElementById('evo-waist').value = '';
    document.getElementById('evo-belly').value = '';
    document.getElementById('evo-arm').value = '';
    document.getElementById('evo-thigh-l').value = '';
    document.getElementById('evo-thigh-r').value = '';
    document.getElementById('evo-calf-l').value = '';
    document.getElementById('evo-calf-r').value = '';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // onAuthStateChanged handles initialization now
});

// ==========================================
// TABS LOGIC
// ==========================================
const tabBtns = document.querySelectorAll('.tab-btn:not(#btn-export-pdf)');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const tabId = btn.getAttribute('data-tab');

    if (tabId === 'ai-chat-tab' && !window.isPremiumOrProUser) {
      alert("🔒 Recurso bloqueado: Exclusivo dos planos Premium e Nutri (Pro)!\nAcesse 'Meu Perfil' para fazer o upgrade e testar a IA.");
      return;
    }

    tabBtns.forEach(b => b.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));

    btn.classList.add('active');
    document.getElementById(tabId).classList.add('active');

    if (tabId === 'goals-tab') {
      updateMacrosUI();
    }
    if (tabId === 'diet-tab') {
      renderMeals();
      updateDietSummary();
    }
    if (tabId === 'evo-tab') {
      renderChart();
    }
    // ai-chat-tab has no specific initialization function needed
  });
});


// ==========================================
// EXPORT CSV (PLANILHA) LOGIC
// ==========================================
function downloadCSV() {
  const targetUser = currentViewUser || currentUser;
  if (!targetUser || !allUsers[targetUser]) return alert("Nenhum usuário logado.");
  const ud = allUsers[targetUser];
  const p = ud.profile || {};
  let csv = "data:text/csv;charset=utf-8,";
  csv += "=== DADOS DO PERFIL ===\\n";
  csv += "Nome,Idade,Altura (cm),Peso Atual (kg),Gênero,Gordura Corporal (%),Nível de Atividade\\n";
  csv += `"${p.name || ''}",${p.age || ''},${p.height || ''},${p.weight || ''},${p.gender || ''},${p.bodyfat || ''},${p.activity || ''}\\n\\n`;
  csv += "=== METABOLISMO E IMC ===\\n";
  csv += "TMB (kcal),Gasto Diário TDEE (kcal),IMC\\n";
  const weight = parseFloat(p.weight) || 0;
  const height = parseFloat(p.height) || 0;
  let bmr = weight ? 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * (p.age || 0)) : 0;
  csv += `${Math.round(bmr)},${Math.round(bmr * (parseFloat(p.activity) || 1.2))},${weight ? (weight / Math.pow(height / 100, 2)).toFixed(1) : ''}\\n\\n`;
  csv += "=== HISTÓRICO DE EVOLUÇÃO ===\\n";
  csv += "Data,Peso (kg),Pescoço (cm),Peito (cm),Cintura (cm),Abdômen (cm),Braço (cm),Coxa Esq. (cm),Coxa Dir. (cm),Panturrilha Esq. (cm),Panturrilha Dir. (cm)\\n";
  if (ud.evolution) {
    ud.evolution.forEach(e => csv += `${e.date || ''},${e.weight || ''},${e.neck || ''},${e.chest || ''},${e.waist || ''},${e.belly || ''},${e.arm || ''},${e.thighL || ''},${e.thighR || ''},${e.calfL || ''},${e.calfR || ''}\\n`);
  }
  csv += "\\n=== DIÁRIO (ÁGUA E CALORIAS) ===\\n";
  csv += "Data,Água Consumida (ml),Calorias Consumidas (kcal),Carboidratos (g),Proteínas (g),Gorduras (g)\\n";
  if (ud.dailyLogs) {
    Object.keys(ud.dailyLogs).sort().forEach(date => {
      let tc = 0, tcar = 0, tp = 0, tf = 0;
      if (ud.dailyLogs[date].diet) ud.dailyLogs[date].diet.forEach(m => m.foods.forEach(f => { tc += f.cals || 0; tcar += f.c || 0; tp += f.p || 0; tf += f.f || 0; }));
      csv += `${date},${ud.dailyLogs[date].water || 0},${Math.round(tc)},${Math.round(tcar)},${Math.round(tp)},${Math.round(tf)}\\n`;
    });
  }
  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csv));
  link.setAttribute("download", "nutrix_dados.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ==========================================
// EXPORT TXT (RELATÓRIO) LOGIC
// ==========================================
function downloadReport() {
  const targetUser = currentViewUser || currentUser;
  if (!targetUser || !allUsers[targetUser]) {
    alert("Nenhum usuário logado ou dados não encontrados.");
    return;
  }

  const ud = allUsers[targetUser];
  const p = ud.profile || {};
  let content = "data:text/plain;charset=utf-8,";

  // 1. Dados do Perfil
  content += "=========================================\r\n";
  content += "          RELATÓRIO NUTRIX               \r\n";
  content += "=========================================\r\n\r\n";

  content += "=== DADOS DO PERFIL ===\r\n";
  content += `Nome: ${p.name || 'Não informado'}\r\n`;
  content += `Idade: ${p.age || 'N/A'} anos\r\n`;
  content += `Altura: ${p.height || 'N/A'} cm\r\n`;
  content += `Peso Atual: ${p.weight || 'N/A'} kg\r\n`;
  content += `Gênero: ${p.gender === 'male' ? 'Masculino' : (p.gender === 'female' ? 'Feminino' : 'N/A')}\r\n`;
  content += `Gordura Corporal: ${p.bodyfat ? p.bodyfat + '%' : 'N/A'}\r\n`;
  content += `Nível de Atividade: ${p.activity || 'N/A'}\r\n\r\n`;

  // Cálculo de TMB e IMC para colocar no TXT
  let bmr = 0;
  if (p.weight && p.height && p.age) {
    const weight = parseFloat(p.weight);
    const height = parseFloat(p.height);
    const age = parseFloat(p.age);
    const formula = p.formula || 'harris';
    if (p.bodyfat) {
      const lbm = weight * (1 - (parseFloat(p.bodyfat) / 100));
      bmr = 370 + (21.6 * lbm);
    } else {
      if (formula === 'mifflin') {
        if (p.gender === 'male') {
          bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
        } else {
          bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
        }
      } else if (formula === 'fao') {
        if (age >= 18 && age <= 30) {
          bmr = p.gender === 'male' ? (15.3 * weight) + 679 : (14.7 * weight) + 496;
        } else if (age > 30 && age <= 60) {
          bmr = p.gender === 'male' ? (11.6 * weight) + 879 : (8.7 * weight) + 829;
        } else if (age > 60) {
          bmr = p.gender === 'male' ? (13.5 * weight) + 487 : (10.5 * weight) + 596;
        } else {
          bmr = p.gender === 'male' ? (17.5 * weight) + 651 : (12.2 * weight) + 746;
        }
      } else if (formula === 'schofield') {
        if (p.gender === 'male') {
          if (age < 3) bmr = (59.512 * weight) - 30.4;
          else if (age <= 10) bmr = (22.706 * weight) + 504.3;
          else bmr = (17.686 * weight) + 658.2;
        } else {
          if (age < 3) bmr = (58.317 * weight) - 31.1;
          else if (age <= 10) bmr = (20.315 * weight) + 485.9;
          else bmr = (13.384 * weight) + 692.6;
        }
      } else if (formula === 'harris_crianca') {
        if (p.gender === 'male') {
          bmr = 66.5 + (13.75 * weight) + (5.003 * height) - (6.75 * age);
        } else {
          bmr = 655.1 + (9.563 * weight) + (1.850 * height) - (4.676 * age);
        }
      } else if (formula === 'min_saude_gestante_2005') {
        let baseBMR;
        if (age >= 10 && age <= 18) {
          baseBMR = (13.384 * weight) + 692.6; // Fórmula para adolescente
        } else {
          baseBMR = 655.1 + (9.563 * weight) + (1.850 * height) - (4.676 * age); // Fórmula adulta
        }
        const tri = parseInt(p.trimester || 1);
        const extra = tri === 1 ? 0 : (tri === 2 ? 340 : 452);
        const act = parseFloat(p.activity) || 1.2;
        bmr = baseBMR + (extra / act);
      } else {
        if (p.gender === 'male') {
          bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
        } else {
          bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
        }
      }
    }
    const tdee = Math.round(bmr * (parseFloat(p.activity) || 1.2));
    const imc = (weight / ((height / 100) * (height / 100))).toFixed(1);

    content += "=== METABOLISMO E IMC ===\r\n";
    content += `TMB: ${Math.round(bmr)} kcal\r\n`;
    content += `Gasto Diário (TDEE): ${tdee} kcal\r\n`;
    content += `IMC: ${imc}\r\n\r\n`;
  }

  // 2. Evolução Histórica
  content += "=== HISTÓRICO DE EVOLUÇÃO ===\r\n";
  if (ud.evolution && ud.evolution.length > 0) {
    ud.evolution.forEach(evo => {
      content += `[Data: ${evo.date || 'N/A'}]\r\n`;
      content += `Peso: ${evo.weight || '-'}kg | Pescoço: ${evo.neck || '-'}cm | Peito: ${evo.chest || '-'}cm | Cintura: ${evo.waist || '-'}cm | Abdômen: ${evo.belly || '-'}cm\r\n`;
      content += `Braço: ${evo.arm || '-'}cm | Coxa Esq: ${evo.thighL || '-'}cm | Coxa Dir: ${evo.thighR || '-'}cm | Pant. Esq: ${evo.calfL || '-'}cm | Pant. Dir: ${evo.calfR || '-'}cm\r\n`;
      content += "-----------------------------------------\r\n";
    });
  } else {
    content += "Nenhum registro de evolução.\r\n";
  }
  content += "\r\n";

  // 3. Diário Alimentar e Água
  content += "=== DIÁRIO ALIMENTAR E ÁGUA ===\r\n";
  if (ud.dailyLogs && Object.keys(ud.dailyLogs).length > 0) {
    Object.keys(ud.dailyLogs).sort().forEach(date => {
      const log = ud.dailyLogs[date];
      let totalCals = 0, totalC = 0, totalP = 0, totalF = 0;
      if (log.diet) {
        log.diet.forEach(meal => {
          meal.foods.forEach(food => {
            totalCals += food.cals || 0;
            totalC += food.c || 0;
            totalP += food.p || 0;
            totalF += food.f || 0;
          });
        });
      }
      content += `[Data: ${date}]\r\n`;
      content += `Água Consumida: ${log.water || 0} ml\r\n`;
      content += `Calorias Totais: ${Math.round(totalCals)} kcal\r\n`;
      content += `Macros: ${Math.round(totalC)}g Carbo | ${Math.round(totalP)}g Prot | ${Math.round(totalF)}g Gord\r\n`;
      content += "-----------------------------------------\r\n";
    });
  } else {
    content += "Nenhum registro no diário.\r\n";
  }

  // Download
  const encodedUri = encodeURI(content);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "nutrix_relatorio.txt");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

document.getElementById('btn-export-txt').addEventListener('click', downloadReport);
document.getElementById('btn-export-csv').addEventListener('click', downloadCSV);

// ==========================================
// TAB 1: CALCULATOR
// ==========================================
let currentGender = 'male';
const genderBtns = document.querySelectorAll('.gender-btn');
genderBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    genderBtns.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    currentGender = e.target.dataset.gender;
  });
});

const calcForm = document.getElementById('calc-form');
const resultsPanel = document.getElementById('results-panel');
const weightInput = document.getElementById('weight');

function runCalculator(autoSwitch = true, shouldSaveProfile = true) {
  const name = document.getElementById('name').value;
  const age = parseFloat(document.getElementById('age').value);
  const height = parseFloat(document.getElementById('height').value);
  const weight = parseFloat(weightInput.value);
  const bodyfat = document.getElementById('bodyfat').value ? parseFloat(document.getElementById('bodyfat').value) : null;
  const activityMultiplier = parseFloat(document.getElementById('activity').value);
  const formula = document.getElementById('formula') ? document.getElementById('formula').value : 'harris';
  const trimester = document.getElementById('trimester') ? parseInt(document.getElementById('trimester').value) : 1;

  if (!age || !height || !weight) return;

  let bmr = 0;
  if (bodyfat) {
    const lbm = weight * (1 - (bodyfat / 100));
    bmr = 370 + (21.6 * lbm);
  } else {
    if (formula === 'mifflin') {
      if (currentGender === 'male') {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
      } else {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
      }
    } else if (formula === 'fao') {
      if (age >= 18 && age <= 30) {
        bmr = currentGender === 'male' ? (15.3 * weight) + 679 : (14.7 * weight) + 496;
      } else if (age > 30 && age <= 60) {
        bmr = currentGender === 'male' ? (11.6 * weight) + 879 : (8.7 * weight) + 829;
      } else if (age > 60) {
        bmr = currentGender === 'male' ? (13.5 * weight) + 487 : (10.5 * weight) + 596;
      } else {
        bmr = currentGender === 'male' ? (17.5 * weight) + 651 : (12.2 * weight) + 746;
      }
    } else if (formula === 'schofield') {
      if (currentGender === 'male') {
        if (age < 3) bmr = (59.512 * weight) - 30.4;
        else if (age <= 10) bmr = (22.706 * weight) + 504.3;
        else bmr = (17.686 * weight) + 658.2;
      } else {
        if (age < 3) bmr = (58.317 * weight) - 31.1;
        else if (age <= 10) bmr = (20.315 * weight) + 485.9;
        else bmr = (13.384 * weight) + 692.6;
      }
    } else if (formula === 'harris_crianca') {
      if (currentGender === 'male') {
        bmr = 66.5 + (13.75 * weight) + (5.003 * height) - (6.75 * age);
      } else {
        bmr = 655.1 + (9.563 * weight) + (1.850 * height) - (4.676 * age);
      }
    } else if (formula === 'min_saude_gestante_2005') {
      let baseBMR;
      if (age >= 10 && age <= 18) {
        baseBMR = (13.384 * weight) + 692.6; // Fórmula para adolescente
      } else {
        baseBMR = 655.1 + (9.563 * weight) + (1.850 * height) - (4.676 * age); // Fórmula adulta
      }
      const extra = trimester === 1 ? 0 : (trimester === 2 ? 340 : 452);
      // Adicionando o custo calórico dividido pelo multiplicador para que o TDEE final some corretamente sem multiplicar o extra pelo NAF
      bmr = baseBMR + (extra / activityMultiplier);
    } else {
      if (currentGender === 'male') {
        bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
      } else {
        bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
      }
    }
  }

  const tdee = bmr * activityMultiplier;
  globalTDEE = Math.round(tdee);

  document.getElementById('tmb-value').innerHTML = `${Math.round(bmr)} <span>kcal</span>`;
  document.getElementById('tdee-value').innerHTML = `${globalTDEE} <span>kcal</span>`;

  // IMC calculation
  const imc = weight / ((height / 100) * (height / 100));
  let imcClass = '';
  let imcColor = 'var(--text-secondary)';

  if (imc < 18.5) { imcClass = 'Abaixo do peso'; imcColor = '#ffb703'; }
  else if (imc >= 18.5 && imc <= 24.9) { imcClass = 'Peso normal'; imcColor = '#8ac926'; }
  else if (imc >= 25 && imc <= 29.9) { imcClass = 'Sobrepeso'; imcColor = '#ffca3a'; }
  else if (imc >= 30 && imc <= 34.9) { imcClass = 'Obesidade Grau I'; imcColor = '#ff595e'; }
  else if (imc >= 35 && imc <= 39.9) { imcClass = 'Obesidade Grau II'; imcColor = '#d90429'; }
  else if (imc >= 40) { imcClass = 'Obesidade Grau III'; imcColor = '#9b2226'; }

  document.getElementById('imc-value').textContent = imc.toFixed(1);
  const imcEl = document.getElementById('imc-class');
  imcEl.textContent = imcClass;
  imcEl.style.color = imcColor;


  resultsPanel.style.display = 'flex';
  setTimeout(() => { resultsPanel.classList.add('visible'); }, 50);

  if (shouldSaveProfile) saveProfileData();
  updateMacrosUI();
  updateDietSummary();
  updateWaterUI();

  if (autoSwitch) {
    document.querySelector('[data-tab="goals-tab"]').click();
  }
}

function saveProfileData() {
  const targetUser = currentViewUser || currentUser;
  const existing = allUsers[targetUser]?.profile || {};

  const profile = {
    ...existing,
    name: document.getElementById('name').value,
    gender: currentGender,
    age: document.getElementById('age').value,
    height: document.getElementById('height').value,
    weight: document.getElementById('weight').value,
    bodyfat: document.getElementById('bodyfat').value,
    activity: document.getElementById('activity').value,
    formula: document.getElementById('formula') ? document.getElementById('formula').value : 'harris'
  };
  saveToLocally('profile', profile);
}

calcForm.addEventListener('submit', (e) => {
  e.preventDefault();
  runCalculator(true);
  sendDataToGoogleSheets();
});

// ==========================================
// GOOGLE SHEETS INTEGRATION
// ==========================================
async function sendDataToGoogleSheets() {
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzZSypp1GCaYNeIzFJMXfX5hvrJgcuDRydu7cJhnHA_jFvOX2VQXJJItrgJknpc-gTW/exec";

  if (SCRIPT_URL === "SUA_URL_DO_GOOGLE_AQUI") {
    console.log("Integração com Google Sheets aguardando a URL do Web App.");
    return;
  }

  const targetUser = currentViewUser || currentUser;
  const p = allUsers[targetUser]?.profile || {};

  // Pegando os resultados da tela
  const tmb = document.getElementById('tmb-value').textContent.replace(' kcal', '').trim();
  const tdee = document.getElementById('tdee-value').textContent.replace(' kcal', '').trim();
  const imc = document.getElementById('imc-value').textContent.trim();

  const payload = {
    nome: p.name || "",
    idade: p.age || "",
    altura: p.height || "",
    peso: p.weight || "",
    genero: p.gender || "",
    tmb: tmb,
    tdee: tdee,
    imc: imc,
    data: new Date().toLocaleDateString('pt-BR')
  };

  try {
    fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain'
      },
      body: JSON.stringify(payload)
    });
    console.log("Dados enviados para a planilha!");
  } catch (error) {
    console.error("Erro ao enviar para a planilha:", error);
  }
}

// ==========================================
// TAB 2: GOALS (MACROS)
// ==========================================
const inputMacroC = document.getElementById('input-macro-c');
const inputMacroP = document.getElementById('input-macro-p');
const inputMacroF = document.getElementById('input-macro-f');
const macroError = document.getElementById('macro-error');
const weightGoalSelect = document.getElementById('weight-goal');

function updateMacrosUI() {
  const c = parseInt(inputMacroC.value) || 0;
  const p = parseInt(inputMacroP.value) || 0;
  const f = parseInt(inputMacroF.value) || 0;
  const total = c + p + f;

  const delta = parseInt(weightGoalSelect.value) || 0;
  const targetCalories = Math.max(0, globalTDEE + delta);

  macrosPercents = { c, p, f, goalDelta: delta };
  saveToLocally('macros', macrosPercents);

  document.getElementById('goals-tdee-display').innerHTML = `${targetCalories} <span>kcal</span>`;
  document.getElementById('goals-base-tdee').textContent = `Gasto Basal (TDEE): ${globalTDEE} kcal`;

  if (total !== 100) {
    macroError.style.display = 'block';
    document.getElementById('macro-c-grams').innerHTML = `--<span>g</span>`;
    document.getElementById('macro-p-grams').innerHTML = `--<span>g</span>`;
    document.getElementById('macro-f-grams').innerHTML = `--<span>g</span>`;
  } else {
    macroError.style.display = 'none';

    // Calcula gramas baseadas nas calorias ALVO (Target)
    macrosGrams.c = Math.round((targetCalories * (c / 100)) / 4);
    macrosGrams.p = Math.round((targetCalories * (p / 100)) / 4);
    macrosGrams.f = Math.round((targetCalories * (f / 100)) / 9);

    document.getElementById('macro-c-grams').innerHTML = `${macrosGrams.c}<span>g</span>`;
    document.getElementById('macro-p-grams').innerHTML = `${macrosGrams.p}<span>g</span>`;
    document.getElementById('macro-f-grams').innerHTML = `${macrosGrams.f}<span>g</span>`;
  }
  updateDietSummary();
}

let isBalancing = false;
function balanceMacros(changedInput) {
  if (isBalancing) return;
  isBalancing = true;

  let c = parseInt(inputMacroC.value) || 0;
  let p = parseInt(inputMacroP.value) || 0;
  let f = parseInt(inputMacroF.value) || 0;

  if (changedInput === 'c') {
    let rem = 100 - c;
    if (rem < 0) { c = 100; rem = 0; inputMacroC.value = c; }
    if (f > rem) { f = rem; p = 0; } else { p = rem - f; }
  } else if (changedInput === 'p') {
    let rem = 100 - p;
    if (rem < 0) { p = 100; rem = 0; inputMacroP.value = p; }
    if (f > rem) { f = rem; c = 0; } else { c = rem - f; }
  } else if (changedInput === 'f') {
    let rem = 100 - f;
    if (rem < 0) { f = 100; rem = 0; inputMacroF.value = f; }
    if (p > rem) { p = rem; c = 0; } else { c = rem - p; }
  }

  inputMacroC.value = c;
  inputMacroP.value = p;
  inputMacroF.value = f;

  isBalancing = false;
  updateMacrosUI();
}

inputMacroC.addEventListener('input', () => balanceMacros('c'));
inputMacroP.addEventListener('input', () => balanceMacros('p'));
inputMacroF.addEventListener('input', () => balanceMacros('f'));
weightGoalSelect.addEventListener('input', updateMacrosUI);


// ==========================================
// WATER TRACKER LOGIC
// ==========================================
function saveWaterData() {
  const targetUser = currentViewUser || currentUser;
  if (!targetUser || !allUsers[targetUser]) return;
  const ud = allUsers[targetUser];
  if (!ud.dailyLogs) ud.dailyLogs = {};
  if (!ud.dailyLogs[currentDate]) ud.dailyLogs[currentDate] = {};
  ud.dailyLogs[currentDate].water = waterConsumed;
  saveToLocally('dailyLogs', ud.dailyLogs);
}

function updateWaterUI() {
  const weight = parseFloat(document.getElementById('weight').value) || 0;
  const targetWater = weight > 0 ? weight * 35 : 0; // 35ml per kg

  document.getElementById('water-target').textContent = targetWater;
  document.getElementById('water-target-l').textContent = (targetWater / 1000).toFixed(1);
  document.getElementById('water-consumed-display').textContent = waterConsumed;

  let percent = 0;
  if (targetWater > 0) {
    percent = Math.min(100, Math.round((waterConsumed / targetWater) * 100));
  }

  document.getElementById('water-percent').textContent = `${percent}%`;
  document.getElementById('water-bar').style.width = `${percent}%`;
}


document.getElementById('btn-water-250').addEventListener('click', () => {
  waterConsumed += 250;
  saveWaterData();
  updateWaterUI();
});

document.getElementById('btn-water-500').addEventListener('click', () => {
  waterConsumed += 500;
  saveWaterData();
  updateWaterUI();
});

document.getElementById('btn-water-custom').addEventListener('click', () => {
  const input = document.getElementById('custom-water-input');
  const val = parseInt(input.value);
  if (!isNaN(val) && val > 0) {
    waterConsumed += val;
    input.value = '';
    saveWaterData();
    updateWaterUI();
  }
});


document.getElementById('btn-water-500').addEventListener('click', () => {
  waterConsumed += 500;
  saveWaterData();
  updateWaterUI();
});

document.getElementById('btn-water-reset').addEventListener('click', () => {
  waterConsumed = 0;
  saveWaterData();
  updateWaterUI();
});

// ==========================================
// TAB 3: DIET PLAN
// ==========================================
const mealsContainer = document.getElementById('meals-container');
const foodModal = document.getElementById('food-modal');
const foodForm = document.getElementById('food-form');
const btnCloseModal = document.getElementById('btn-close-modal');

// Realtime calories calc in modal
const inputFoodName = document.getElementById('food-name');
const autocompleteResults = document.getElementById('autocomplete-results');
const inputFoodWeight = document.getElementById('food-weight');
const inputFoodC = document.getElementById('food-c');
const inputFoodP = document.getElementById('food-p');
const inputFoodF = document.getElementById('food-f');
const foodCalsDisplay = document.getElementById('food-cals-display');

let selectedFood = null;
let allFoods = [];

// Carrega os dados locais da Tabela TACO uma vez
fetch('/taco.json')
  .then(res => res.json())
  .then(data => {
    allFoods = data;
  })
  .catch(console.error);

// Autocomplete Logic (Custom + TACO)
let searchTimeout = null;
const normalizeString = (str) => str ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim() : "";

inputFoodName.addEventListener('input', (e) => {
  const originalQuery = e.target.value.trim();
  const query = normalizeString(originalQuery);
  autocompleteResults.innerHTML = '<div class="autocomplete-item" style="color: var(--text-secondary);">Buscando...</div>';
  autocompleteResults.style.display = 'block';
  selectedFood = null;

  if (query.length < 2) {
    autocompleteResults.style.display = 'none';
    return;
  }

  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(async () => {
    let combinedResults = [];

    // 1. Meus Alimentos (Personalizados)
    const targetUser = currentViewUser || currentUser;
    const ud = allUsers[targetUser] || {};
    const customFoods = ud.customFoods || [];
    const customMatches = customFoods.filter(f => normalizeString(f.name).includes(query)).map(f => ({ ...f, source: 'Personalizado' }));
    combinedResults = combinedResults.concat(customMatches);

    // 2. TACO
    const tacoMatches = allFoods.filter(food => food.description && normalizeString(food.description).includes(query)).slice(0, 5);
    tacoMatches.forEach(p => {
      const parseValue = (val) => {
        if (typeof val === 'number') return val;
        if (typeof val === 'string' && val.trim() !== '' && val !== 'NA' && val !== 'Tr') return parseFloat(val.replace(',', '.')) || 0;
        return 0;
      };
      combinedResults.push({
        name: p.description,
        weight: 100, // TACO is per 100g
        c: parseValue(p.carbohydrate_g),
        p: parseValue(p.protein_g),
        f: parseValue(p.lipid_g),
        source: 'TACO'
      });
    });

    renderAutocompleteResults(combinedResults);
  }, 500); // Debounce de 500ms para não floodar a API
});

function renderAutocompleteResults(results) {
  autocompleteResults.innerHTML = '';

  if (results.length > 0) {
    results.forEach(foodObj => {
      const div = document.createElement('div');
      div.className = 'autocomplete-item';

      let badgeColor = '#c471ed'; // Personalizado
      if (foodObj.source === 'TACO') badgeColor = '#2cb67d';

      div.innerHTML = `
        <strong>${foodObj.name}</strong> <span style="font-size:0.7rem; background:${badgeColor}33; color:${badgeColor}; padding:2px 6px; border-radius:4px; margin-left:5px;">${foodObj.source}</span><br>
        <span style="font-size:0.8rem; color:var(--text-secondary)">C:${foodObj.c.toFixed(1)}g | P:${foodObj.p.toFixed(1)}g | G:${foodObj.f.toFixed(1)}g (em ${foodObj.weight}g/ml)</span>
      `;
      div.addEventListener('click', () => {
        selectedFood = {
          name: foodObj.name,
          c: foodObj.c / (foodObj.weight / 100), // converte para 100g para o calculo
          p: foodObj.p / (foodObj.weight / 100),
          f: foodObj.f / (foodObj.weight / 100)
        };
        inputFoodName.value = foodObj.name;
        autocompleteResults.style.display = 'none';
        calculateMacrosFromWeight();
      });
      autocompleteResults.appendChild(div);
    });
  } else {
    autocompleteResults.innerHTML = '<div class="autocomplete-item" style="color: var(--warning-color);">Nenhum alimento encontrado.</div>';
  }

  // Add the "Create Custom Food" button at the end
  const createBtn = document.createElement('div');
  createBtn.className = 'autocomplete-item';
  createBtn.style.textAlign = 'center';
  createBtn.style.background = 'rgba(196, 113, 237, 0.1)';
  createBtn.style.color = '#c471ed';
  createBtn.style.fontWeight = 'bold';
  createBtn.style.borderTop = '1px solid var(--border-color)';
  createBtn.innerHTML = '➕ Não achou? Criar Alimento Personalizado';
  createBtn.addEventListener('click', () => {
    autocompleteResults.style.display = 'none';
    document.getElementById('cf-name').value = inputFoodName.value;
    document.getElementById('custom-food-modal').style.display = 'flex';
  });
  autocompleteResults.appendChild(createBtn);
}

// Hide autocomplete when clicking outside
document.addEventListener('click', (e) => {
  if (e.target !== inputFoodName && e.target !== autocompleteResults) {
    autocompleteResults.style.display = 'none';
  }
});

function calculateMacrosFromWeight() {
  if (!selectedFood) return;
  const weight = parseFloat(inputFoodWeight.value) || 0;
  const multiplier = weight / 100;

  inputFoodC.value = (selectedFood.c * multiplier).toFixed(1);
  inputFoodP.value = (selectedFood.p * multiplier).toFixed(1);
  inputFoodF.value = (selectedFood.f * multiplier).toFixed(1);

  updateModalCalories();
}

inputFoodWeight.addEventListener('input', () => {
  if (selectedFood) calculateMacrosFromWeight();
});

function updateModalCalories() {
  const c = parseFloat(inputFoodC.value) || 0;
  const p = parseFloat(inputFoodP.value) || 0;
  const f = parseFloat(inputFoodF.value) || 0;
  const cals = Math.round((c * 4) + (p * 4) + (f * 9));
  foodCalsDisplay.textContent = `${cals} kcal`;
}
[inputFoodC, inputFoodP, inputFoodF].forEach(inp => inp.addEventListener('input', updateModalCalories));

function saveDietData() {
  const targetUser = currentViewUser || currentUser;
  if (!targetUser || !allUsers[targetUser]) return;
  const ud = allUsers[targetUser];
  if (!ud.dailyLogs) ud.dailyLogs = {};
  if (!ud.dailyLogs[currentDate]) ud.dailyLogs[currentDate] = {};
  ud.dailyLogs[currentDate].diet = mealsData;
  saveToLocally('dailyLogs', ud.dailyLogs);
}

function renderMeals() {
  mealsContainer.innerHTML = '';
  mealsData.forEach(meal => {
    let mealTotalCals = 0;
    let mealC = 0, mealP = 0, mealF = 0;

    let foodsHtml = '';
    if (meal.foods.length > 0) {
      foodsHtml = '<ul class="food-list">';
      meal.foods.forEach((food, index) => {
        mealTotalCals += food.cals;
        mealC += food.c; mealP += food.p; mealF += food.f;

        foodsHtml += `
          <li class="food-item">
            <div class="food-info">
              <span class="food-name">${food.name}</span>
              <div class="food-macros">
                <span class="c">C: ${food.c}g</span>
                <span class="p">P: ${food.p}g</span>
                <span class="f">G: ${food.f}g</span>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 1rem;">
              <span class="food-cals">${food.cals} kcal</span>
              <button class="btn-remove-food" data-meal="${meal.id}" data-index="${index}" style="background:none; border:none; color:var(--warning-color); cursor:pointer; font-size:1.2rem;">&times;</button>
            </div>
          </li>
        `;
      });
      foodsHtml += '</ul>';
    }

    const mealSection = document.createElement('div');
    mealSection.className = 'meal-section';
    mealSection.innerHTML = `
      <div class="meal-header">
        <span class="meal-title">${meal.title}</span>
        <div style="text-align: right;">
          <span class="meal-total">${Math.round(mealTotalCals)} kcal</span>
          <span class="meal-total-macros">C:${Math.round(mealC)}g | P:${Math.round(mealP)}g | G:${Math.round(mealF)}g</span>
        </div>
      </div>
      <div class="meal-body">
        ${foodsHtml}
        <button type="button" class="btn-add-food" data-meal="${meal.id}">+ Adicionar Alimento</button>
      </div>
    `;
    mealsContainer.appendChild(mealSection);
  });

  document.querySelectorAll('.btn-add-food').forEach(btn => {
    btn.addEventListener('click', (e) => {
      openFoodModal(e.target.dataset.meal);
    });
  });

  document.querySelectorAll('.btn-remove-food').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const mId = btn.dataset.meal;
      const fIdx = btn.dataset.index;
      const mIndex = mealsData.findIndex(m => m.id === mId);
      mealsData[mIndex].foods.splice(fIdx, 1);
      saveDietData();
      renderMeals();
      updateDietSummary();
    });
  });
}

function updateDietSummary() {
  let totalCals = 0, totalC = 0, totalP = 0, totalF = 0;
  mealsData.forEach(meal => {
    meal.foods.forEach(food => {
      totalCals += food.cals;
      totalC += food.c;
      totalP += food.p;
      totalF += food.f;
    });
  });

  const targetCalories = Math.max(0, globalTDEE + (parseInt(weightGoalSelect.value) || 0));
  let remaining = targetCalories - totalCals;

  document.getElementById('diet-target').textContent = targetCalories;
  document.getElementById('diet-consumed').textContent = Math.round(totalCals);

  const remainingEl = document.getElementById('diet-remaining');
  remainingEl.textContent = Math.round(remaining);

  if (remaining < 0) remainingEl.style.color = 'var(--warning-color)';
  else if (remaining === 0) remainingEl.style.color = 'var(--text-secondary)';
  else remainingEl.style.color = 'var(--success-color)';

  // Macros progress
  document.getElementById('diet-c-target').textContent = macrosGrams.c;
  document.getElementById('diet-p-target').textContent = macrosGrams.p;
  document.getElementById('diet-f-target').textContent = macrosGrams.f;

  document.getElementById('diet-c-cons').textContent = Math.round(totalC);
  document.getElementById('diet-p-cons').textContent = Math.round(totalP);
  document.getElementById('diet-f-cons').textContent = Math.round(totalF);

  renderMacrosChart(totalC, totalP, totalF);
}

function renderMacrosChart(totalC, totalP, totalF) {
  if (typeof Chart === 'undefined') return;
  const ctx = document.getElementById('macrosPieChart');
  if (!ctx) return;

  const cCals = totalC * 4;
  const pCals = totalP * 4;
  const fCals = totalF * 9;
  const totalCals = cCals + pCals + fCals;

  if (totalCals === 0) {
    ctx.style.display = 'none';
    const msg = document.getElementById('no-diet-msg');
    if (msg) msg.style.display = 'block';
    return;
  }

  ctx.style.display = 'block';
  const msg = document.getElementById('no-diet-msg');
  if (msg) msg.style.display = 'none';

  if (macrosChartInstance) macrosChartInstance.destroy();

  if (typeof ChartDataLabels !== 'undefined') {
    Chart.register(ChartDataLabels);
  }

  macrosChartInstance = new Chart(ctx.getContext('2d'), {
    type: 'pie',
    data: {
      labels: ['Carboidratos', 'Proteínas', 'Gorduras'],
      datasets: [{
        data: [cCals, pCals, fCals],
        backgroundColor: ['#ffd166', '#ef476f', '#118ab2'],
        borderWidth: 0,
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#fffffe' } },
        datalabels: {
          color: '#000000',
          font: { weight: 'bold', size: 14 },
          formatter: (value, context) => {
            let perc = ((value / totalCals) * 100).toFixed(1);
            return perc > 0 ? perc + '%' : '';
          }
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              let val = context.raw || 0;
              let perc = ((val / totalCals) * 100).toFixed(1);
              return ` ${context.label}: ${Math.round(val)} kcal (${perc}%)`;
            }
          }
        }
      }
    }
  });
}

function openFoodModal(mealId) {
  const meal = mealsData.find(m => m.id === mealId);
  document.getElementById('modal-meal-title').textContent = `Adicionar no ${meal.title}`;
  document.getElementById('food-meal-id').value = mealId;
  document.getElementById('food-name').value = '';
  document.getElementById('food-weight').value = '100';
  selectedFood = null;
  autocompleteResults.style.display = 'none';
  inputFoodC.value = ''; inputFoodP.value = ''; inputFoodF.value = '';
  updateModalCalories();

  foodModal.classList.add('active');
  document.getElementById('food-name').focus();
}

function closeFoodModal() { foodModal.classList.remove('active'); }
btnCloseModal.addEventListener('click', closeFoodModal);
foodModal.addEventListener('click', (e) => { if (e.target === foodModal) closeFoodModal(); });

foodForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const mealId = document.getElementById('food-meal-id').value;
  const weight = document.getElementById('food-weight').value;
  // If it's a selected food or manually typed, we append the weight to the name for clarity
  let baseName = document.getElementById('food-name').value;
  let finalName = baseName.includes('(') ? baseName : `${baseName} (${weight}g)`;

  const c = parseFloat(inputFoodC.value) || 0;
  const p = parseFloat(inputFoodP.value) || 0;
  const f = parseFloat(inputFoodF.value) || 0;
  const cals = Math.round((c * 4) + (p * 4) + (f * 9));

  const fiber = parseFloat(document.getElementById('food-fiber').value) || 0;
  const sugar = parseFloat(document.getElementById('food-sugar').value) || 0;
  const satFat = parseFloat(document.getElementById('food-satFat').value) || 0;
  const transFat = parseFloat(document.getElementById('food-transFat').value) || 0;
  const monoFat = parseFloat(document.getElementById('food-monoFat').value) || 0;
  const polyFat = parseFloat(document.getElementById('food-polyFat').value) || 0;
  const cholesterol = parseFloat(document.getElementById('food-cholesterol').value) || 0;
  const sodium = parseFloat(document.getElementById('food-sodium').value) || 0;
  const potassium = parseFloat(document.getElementById('food-potassium').value) || 0;
  const iron = parseFloat(document.getElementById('food-iron').value) || 0;
  const calcium = parseFloat(document.getElementById('food-calcium').value) || 0;
  const vitA = parseFloat(document.getElementById('food-vitA').value) || 0;
  const vitC = parseFloat(document.getElementById('food-vitC').value) || 0;
  const vitD = parseFloat(document.getElementById('food-vitD').value) || 0;
  const omega3 = parseFloat(document.getElementById('food-omega3').value) || 0;

  const mealIndex = mealsData.findIndex(m => m.id === mealId);
  if (mealIndex !== -1) {
    mealsData[mealIndex].foods.push({
      name: finalName, c, p, f, cals,
      fiber, sugar, satFat, transFat, monoFat, polyFat, cholesterol, sodium, potassium, iron, calcium, vitA, vitC, vitD, omega3
    });
    saveDietData();
    renderMeals();
    updateDietSummary();
    closeFoodModal();
  }
});

// ==========================================
// ARTIFICIAL INTELLIGENCE (OPENAI API)
// ==========================================
// Cole sua chave da OpenAI aqui:
let openaiApiKey = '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';

let appChatHistory = []; // Memória da conversa da IA

async function checkAndIncrementAiUsage() {
  if (!window.isPremiumOrProUser) return false;

  // A IA sempre desconta do limite de quem está logado (ex: o Nutricionista)
  const userToCheck = currentUser;
  if (!allUsers[userToCheck]) return false;

  const p = allUsers[userToCheck].profile || {};
  const limit = p.plan === 'pro' ? 80 : 30; // 80 for pro, 30 for premium
  const today = new Date().toISOString().split('T')[0];

  if (!p.aiUsage || p.aiUsage.date !== today) {
    p.aiUsage = { date: today, count: 0 };
  }

  if (p.aiUsage.count >= limit) {
    alert(`Você atingiu o limite de ${limit} consultas da IA por hoje. O limite será renovado à meia-noite!`);
    return false;
  }

  p.aiUsage.count += 1;
  // Save to firebase
  await setDoc(doc(db, 'users', userToCheck), { profile: { aiUsage: p.aiUsage } }, { merge: true });
  return true;
}


// Modal IA Tabs
const btnModalManual = document.getElementById('btn-modal-manual');
const btnModalIa = document.getElementById('btn-modal-ia');
const sectionManual = document.getElementById('modal-section-manual');
const sectionIa = document.getElementById('modal-section-ia');

btnModalManual.addEventListener('click', () => {
  btnModalManual.classList.add('active');
  btnModalManual.style.borderColor = 'var(--accent-color)';
  btnModalManual.style.color = 'var(--text-primary)';

  btnModalIa.classList.remove('active');
  btnModalIa.style.borderColor = '#c471ed';
  btnModalIa.style.color = '#c471ed';

  sectionManual.style.display = 'block';
  sectionIa.style.display = 'none';
});

btnModalIa.addEventListener('click', () => {
  if (!window.isPremiumOrProUser) {
    alert("🔒 Recurso bloqueado: Exclusivo dos planos Premium e Nutri (Pro)!\nAcesse 'Meu Perfil' para fazer o upgrade e testar a IA.");
    return;
  }

  btnModalIa.classList.add('active');
  btnModalIa.style.borderColor = '#c471ed';
  btnModalIa.style.color = '#fff';
  btnModalIa.style.background = 'rgba(196, 113, 237, 0.2)';

  btnModalManual.classList.remove('active');
  btnModalManual.style.borderColor = 'transparent';
  btnModalManual.style.color = 'var(--text-secondary)';
  btnModalManual.style.background = 'transparent';

  sectionManual.style.display = 'none';
  sectionIa.style.display = 'block';
});

// Process IA Food
document.getElementById('btn-process-ia').addEventListener('click', async () => {
  const text = document.getElementById('food-ia-input').value.trim();
  if (!text) return;

  const btn = document.getElementById('btn-process-ia');
  const loading = document.getElementById('ia-loading-text');

  btn.disabled = true;
  loading.style.display = 'block';

  try {
    const systemPrompt = `Você é um nutricionista. O usuário vai descrever uma refeição ou alimento. Você deve extrair os macros e micronutrientes aproximados totais e retornar APENAS UM JSON VÁLIDO (sem markdown, sem crases) neste formato exato:
{
  "name": "Nome (ex: 2 Ovos e 1 Pão)",
  "c": 30.5, "p": 12.0, "f": 10.0,
  "fiber": 2.0, "sugar": 0.0,
  "satFat": 3.0, "transFat": 0.0, "monoFat": 4.0, "polyFat": 2.0, "cholesterol": 370,
  "sodium": 140, "potassium": 130, "iron": 1.2, "calcium": 50,
  "vitA": 160, "vitC": 0.0, "vitD": 2.0, "omega3": 0.1
}
Unidades: colesterol(mg), sodium(mg), potassium(mg), calcium(mg), vitA(mcg). Todos os outros em gramas (g) ou miligramas onde comum para a vitamina. Se a informação não existir ou for nula, use 0. Retorne APENAS o JSON.`;

    const canUseAi = await checkAndIncrementAiUsage();
    if (!canUseAi) {
      btn.disabled = false;
      loading.style.display = 'none';
      return;
    }

    const result = await callOpenAIAPI([{ role: "user", content: text }], systemPrompt, openaiApiKey);

    // Clean potential markdown blocks
    const cleanResult = result.replace(/```json/g, '').replace(/```/g, '').trim();
    const macros = JSON.parse(cleanResult);

    // Preenche o formulário manual com os resultados da IA
    document.getElementById('food-name').value = macros.name + " (IA)";
    document.getElementById('food-weight').value = 100; // peso fictício apenas para preencher
    inputFoodC.value = macros.c || 0;
    inputFoodP.value = macros.p || 0;
    inputFoodF.value = macros.f || 0;
    document.getElementById('food-fiber').value = macros.fiber || 0;
    document.getElementById('food-sugar').value = macros.sugar || 0;
    document.getElementById('food-satFat').value = macros.satFat || 0;
    document.getElementById('food-transFat').value = macros.transFat || 0;
    document.getElementById('food-monoFat').value = macros.monoFat || 0;
    document.getElementById('food-polyFat').value = macros.polyFat || 0;
    document.getElementById('food-cholesterol').value = macros.cholesterol || 0;
    document.getElementById('food-sodium').value = macros.sodium || 0;
    document.getElementById('food-potassium').value = macros.potassium || 0;
    document.getElementById('food-iron').value = macros.iron || 0;
    document.getElementById('food-calcium').value = macros.calcium || 0;
    document.getElementById('food-vitA').value = macros.vitA || 0;
    document.getElementById('food-vitC').value = macros.vitC || 0;
    document.getElementById('food-vitD').value = macros.vitD || 0;
    document.getElementById('food-omega3').value = macros.omega3 || 0;

    updateModalCalories();

    // Volta para a aba manual para o usuário confirmar e clicar em Adicionar
    btnModalManual.click();
    document.getElementById('food-ia-input').value = '';

  } catch (err) {
    alert("Erro ao processar: " + err.message);
  } finally {
    btn.disabled = false;
    loading.style.display = 'none';
  }
});

// Chatbot Logic
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');

function appendMessage(text, isUser) {
  const div = document.createElement('div');
  div.className = `chat-message ${isUser ? 'user' : 'bot'}`;

  if (isUser) {
    div.style.background = 'rgba(255,255,255,0.1)';
    div.style.padding = '1rem';
    div.style.borderRadius = '12px 12px 0 12px';
    div.style.alignSelf = 'flex-end';
    div.style.maxWidth = '80%';
    div.innerHTML = `<strong>Você:</strong> ${text}`;
  } else {
    div.style.background = 'rgba(196, 113, 237, 0.1)';
    div.style.borderLeft = '3px solid #c471ed';
    div.style.padding = '1rem';
    div.style.borderRadius = '0 12px 12px 12px';
    div.style.alignSelf = 'flex-start';
    div.style.maxWidth = '80%';

    // Format markdown-like bold text **bold**
    const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    div.innerHTML = `<strong>NutriBot:</strong> ${formattedText}`;
  }

  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

document.getElementById('btn-send-chat').addEventListener('click', async () => {
  const text = chatInput.value.trim();
  if (!text) return;

  appendMessage(text, true);
  chatInput.value = '';

  const loadingId = 'loading-' + Date.now();
  const loadingDiv = document.createElement('div');
  loadingDiv.id = loadingId;
  loadingDiv.style.alignSelf = 'flex-start';
  loadingDiv.style.color = 'var(--text-secondary)';
  loadingDiv.style.fontSize = '0.9rem';
  loadingDiv.textContent = 'Digitando...';
  chatMessages.appendChild(loadingDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  try {
    const targetUser = currentViewUser || currentUser;
    const p = allUsers[targetUser]?.profile || {};
    const tmb = document.getElementById('tmb-value').textContent;
    const tdee = document.getElementById('tdee-value').textContent;
    const imc = document.getElementById('imc-value').textContent;
    const targetCals = document.getElementById('goals-tdee-display').textContent;

    // Obtendo macros e dados da dieta do dia
    const calsConsumed = document.getElementById('diet-consumed').textContent;
    const calsRemaining = document.getElementById('diet-remaining').textContent;
    const targetCarbs = document.getElementById('diet-c-target').textContent;
    const consCarbs = document.getElementById('diet-c-cons').textContent;
    const targetProt = document.getElementById('diet-p-target').textContent;
    const consProt = document.getElementById('diet-p-cons').textContent;
    const targetFat = document.getElementById('diet-f-target').textContent;
    const consFat = document.getElementById('diet-f-cons').textContent;
    const waterTarget = document.getElementById('water-target').textContent;
    const waterConsumedToday = document.getElementById('water-consumed-display').textContent;

    const systemPrompt = `Você é um assistente nutricional avançado chamado NutriBot. Responda de forma concisa, amigável e em português do Brasil.
Você tem acesso aos seguintes dados biológicos do paciente:
Nome: ${p.name || 'Paciente'} | Idade: ${p.age || '?'} anos | Peso: ${p.weight || '?'} kg | Altura: ${p.height || '?'} cm
TMB: ${tmb} kcal | Gasto Diário (TDEE): ${tdee} kcal | IMC: ${imc}

## Metas e Consumo de HOJE:
- Calorias: Consumiu ${calsConsumed} kcal de ${targetCals} kcal (Restam ${calsRemaining} kcal)
- Carboidratos: Consumiu ${consCarbs}g de ${targetCarbs}g
- Proteínas: Consumiu ${consProt}g de ${targetProt}g
- Gorduras: Consumiu ${consFat}g de ${targetFat}g
- Água: Bebida ${waterConsumedToday}ml de ${waterTarget}ml

Leve em consideração o que já foi consumido hoje e os macros/calorias restantes ao avaliar ou sugerir alimentos.

REGRAS DE APRESENTAÇÃO E CÁLCULO:
1. NÃO mostre cálculos matemáticos (multiplicações, somas detalhadas, fórmulas) na tela para o usuário. Isso polui a resposta.
2. Seja direto, limpo e organizado. Apresente os alimentos de forma bem estruturada em tópicos.
3. Mostre os macros de cada alimento individualmente e, logo abaixo, mostre APENAS OS MACROS TOTAIS da refeição (Exemplo: Total da Refeição: 50g de Carbo, 30g de Proteína, 20g de Gordura e X Calorias).
4. Faça a matemática mentalmente para garantir que as porções estão corretas para a meta, mas entregue apenas o resultado final limpo.
5. Formate seu texto de forma agradável, usando negrito para destacar os macros e com espaçamento limpo entre os itens. 
MUITO IMPORTANTE: Se o paciente disser que COMEU alguma coisa (ex: "comi cuscuz com 5 ovos"), você deve OBRIGATORIAMENTE adicionar isso à dieta incluindo no final da sua resposta este bloco de texto:
<FOOD>
<name>Nome da Refeição</name>
<c>30.5</c>
<p>15.0</p>
<f>10.0</f>
<meal>jantar</meal>
</FOOD>
(Use c=carbo, p=proteína, f=gordura em gramas. O campo <meal> DEVE ser APENAS: cafe, almoco, lanche, jantar, ou ceia.)`;

    const canUseAi = await checkAndIncrementAiUsage();
    if (!canUseAi) {
      document.getElementById(loadingId).remove();
      btn.disabled = false;
      return;
    }

    appChatHistory.push({ role: "user", content: text });
    if (appChatHistory.length > 20) appChatHistory.shift(); // Limita histórico

    const result = await callOpenAIAPI(appChatHistory, systemPrompt, openaiApiKey);
    document.getElementById(loadingId).remove();

    let responseText = result;
    appChatHistory.push({ role: "assistant", content: responseText });

    const foodXmlMatch = responseText.match(/<FOOD>([\s\S]*?)<\/FOOD>/i);
    if (foodXmlMatch) {
      try {
        const xml = foodXmlMatch[1];
        const fName = (xml.match(/<name>(.*?)<\/name>/i) || [])[1] || "Refeição";
        const fC = Number((xml.match(/<c>(.*?)<\/c>/i) || [])[1] || 0);
        const fP = Number((xml.match(/<p>(.*?)<\/p>/i) || [])[1] || 0);
        const fF = Number((xml.match(/<f>(.*?)<\/f>/i) || [])[1] || 0);
        const fMeal = ((xml.match(/<meal>(.*?)<\/meal>/i) || [])[1] || "almoco").toLowerCase();

        let mId = 'meal-2'; // default almoço
        if (fMeal.includes("cafe") || fMeal.includes("café")) mId = 'meal-1';
        else if (fMeal.includes("almoco") || fMeal.includes("almoço")) mId = 'meal-2';
        else if (fMeal.includes("lanche")) mId = 'meal-3';
        else if (fMeal.includes("janta") || fMeal.includes("jantar")) mId = 'meal-4';
        else if (fMeal.includes("ceia")) mId = 'meal-5';

        const mIndex = mealsData.findIndex(m => m.id === mId);
        if (mIndex !== -1) {
          const cals = Math.round((fC * 4) + (fP * 4) + (fF * 9));
          mealsData[mIndex].foods.push({ name: fName + " ✨", c: fC, p: fP, f: fF, cals: cals });
          saveDietData();
          renderMeals();
          updateDietSummary();

          responseText = responseText.replace(foodXmlMatch[0], '').trim();
          responseText += `\n\n*(✅ Adicionei **${fName}** automaticamente no seu **${mId === 'meal-1' ? 'Café' : mId === 'meal-2' ? 'Almoço' : mId === 'meal-3' ? 'Lanche' : mId === 'meal-4' ? 'Jantar' : 'Ceia'}**!)*`;
        }
      } catch (e) {
        console.error("Erro ao fazer parse do XML FOOD:", e);
      }
    }

    appendMessage(responseText, false);

  } catch (err) {
    document.getElementById(loadingId).remove();
    console.error(err);
    appendMessage(`Desculpe, erro na API: ${err.message}`, false);
  }
});

chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault(); // Impede de pular linha
    document.getElementById('btn-send-chat').click();
  }
});

// ==========================================
// MICROFONE (Web Speech API)
// ==========================================
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  function setupMic(btnId, inputId) {
    const btn = document.getElementById(btnId);
    const input = document.getElementById(inputId);
    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.continuous = true; // Mantém ouvindo mesmo se der uma pausa
    recognition.interimResults = false;

    let isRecording = false;

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (isRecording) {
        recognition.stop();
        return;
      }
      btn.style.background = '#f64f59';
      btn.textContent = '🔴';
      isRecording = true;
      recognition.start();
    });

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        input.value += (input.value ? " " : "") + finalTranscript;
      }
    };

    recognition.onerror = () => {
      isRecording = false;
      btn.style.background = 'rgba(255,255,255,0.1)';
      btn.textContent = '🎤';
    };

    recognition.onend = () => {
      isRecording = false;
      btn.style.background = 'rgba(255,255,255,0.1)';
      btn.textContent = '🎤';
    };
  }

  // Como os botões podem não existir na hora do carregamento se estiverem em modal,
  // mas aqui no nosso HTML eles estão sempre no DOM.
  setupMic('btn-mic-chat', 'chat-input');
  setupMic('btn-mic-ia', 'food-ia-input');
} else {
  document.getElementById('btn-mic-chat').style.display = 'none';
  document.getElementById('btn-mic-ia').style.display = 'none';
  console.warn("Speech Recognition not supported in this browser.");
}



// ==========================================
// TAB 4: EVOLUTION & CHARTS
// ==========================================
const evoForm = document.getElementById('evo-form');
const photoUpload = document.getElementById('photo-upload');
const photoPreview = document.getElementById('photo-preview');
const photoPlaceholder = document.getElementById('photo-placeholder');
const btnRemovePhoto = document.getElementById('btn-remove-photo');
const btnSaveEvo = document.getElementById('btn-save-evo');
const chartMetricSelect = document.getElementById('chart-metric-select');
const evoDateInput = document.getElementById('evo-date');
if (evoDateInput) {
  evoDateInput.value = new Date().toISOString().split('T')[0];
}

evoForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const dateInput = evoDateInput ? evoDateInput.value : new Date().toISOString().split('T')[0];
  const [year, month, day] = dateInput.split('-');
  const dateStr = `${day}/${month}/${year}`;
  const timestamp = new Date(`${dateInput}T12:00:00`).getTime() + (Date.now() % 1000); // add a few ms to differentiate same day saves

  const entry = {
    date: dateStr,
    timestamp: timestamp,
    weight: document.getElementById('evo-weight').value,
    neck: document.getElementById('evo-neck').value,
    chest: document.getElementById('evo-chest').value,
    waist: document.getElementById('evo-waist').value,
    belly: document.getElementById('evo-belly').value,
    arm: document.getElementById('evo-arm').value,
    thighL: document.getElementById('evo-thigh-l').value,
    thighR: document.getElementById('evo-thigh-r').value,
    calfL: document.getElementById('evo-calf-l').value,
    calfR: document.getElementById('evo-calf-r').value
  };

  evolutionHistory.push(entry);
  evolutionHistory.sort((a, b) => a.timestamp - b.timestamp);
  saveToLocally('evolution', evolutionHistory);

  // Update chart
  renderChart();

  // Sync weight back to Calc Tab
  if (entry.weight) {
    weightInput.value = entry.weight;
    runCalculator(false, true);
  }

  const originalText = btnSaveEvo.textContent;
  btnSaveEvo.textContent = "✓ Salvo no Histórico!";
  btnSaveEvo.style.background = "var(--success-color)";

  setTimeout(() => {
    btnSaveEvo.textContent = originalText;
    btnSaveEvo.style.background = "var(--accent-color)";
  }, 2000);
});

// --- Chart JS Logic ---
function renderChart() {
  // Only render if Chart is loaded (we'll add CDN in HTML)
  if (typeof Chart === 'undefined') return;

  const metric = chartMetricSelect.value;

  // Prepare data
  const labels = [];
  const dataPoints = [];

  evolutionHistory.forEach(entry => {
    if (entry[metric]) {
      // Just keep date string for labels
      labels.push(entry.date);
      dataPoints.push(parseFloat(entry[metric]));
    }
  });

  const ctx = document.getElementById('evolutionChart').getContext('2d');

  const metricLabels = {
    weight: 'Peso (kg)',
    neck: 'Pescoço (cm)',
    chest: 'Peito (cm)',
    waist: 'Cintura (cm)',
    belly: 'Abdômen (cm)',
    arm: 'Braço (cm)',
    thighL: 'Coxa Esq. (cm)',
    thighR: 'Coxa Dir. (cm)',
    calfL: 'Panturrilha Esq. (cm)',
    calfR: 'Panturrilha Dir. (cm)'
  };

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: metricLabels[metric],
        data: dataPoints,
        borderColor: '#7f5af0',
        backgroundColor: 'rgba(127, 90, 240, 0.2)',
        borderWidth: 3,
        pointBackgroundColor: '#2cb67d',
        pointRadius: 5,
        fill: true,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#fffffe' } }
      },
      scales: {
        x: { ticks: { color: '#94a1b2' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: { ticks: { color: '#94a1b2' }, grid: { color: 'rgba(255,255,255,0.05)' } }
      }
    }
  });
}

chartMetricSelect.addEventListener('change', renderChart);

// --- Photo Logic ---
if (photoUpload) {
  photoUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const MAX_SIZE = 400;

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.6);

        const targetUser = currentViewUser || currentUser;
        try {
          localStorage.setItem(`nutripro_photo_${targetUser}`, dataUrl);
          saveToLocally('photo', dataUrl);
          setPhotoPreview(dataUrl);
        } catch (e) {
          alert("Erro ao salvar a foto. Talvez seja muito grande para o navegador.");
        }
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

if (btnRemovePhoto) {
  btnRemovePhoto.addEventListener('click', () => {
    const targetUser = currentViewUser || currentUser;
    localStorage.removeItem(`nutripro_photo_${targetUser}`);
    saveToLocally('photo', '');
    photoPreview.src = '';
    photoPreview.style.display = 'none';
    photoPlaceholder.style.display = 'block';
    btnRemovePhoto.style.display = 'none';
    photoUpload.value = '';
  });
}

function setPhotoPreview(src) {
  if (!photoPreview) return;
  photoPreview.src = src;
  photoPreview.style.display = 'block';
  photoPlaceholder.style.display = 'none';
  btnRemovePhoto.style.display = 'block';
}

// ==========================================
// PROFILE LOGIC
// ==========================================
const profileModal = document.getElementById('profile-modal');
const btnProfile = document.getElementById('btn-profile');
const btnCloseProfile = document.getElementById('btn-close-profile');
const profileForm = document.getElementById('profile-form');
const headerAvatarImg = document.getElementById('header-avatar-img');
const profileModalPreview = document.getElementById('profile-modal-preview');
const customAvatarUpload = document.getElementById('custom-avatar-upload');
const btnUploadAvatar = document.getElementById('btn-upload-avatar');

let currentAvatarBase64 = null;

// Custom Food Logic
const customFoodModal = document.getElementById('custom-food-modal');
const customFoodForm = document.getElementById('custom-food-form');

document.getElementById('btn-close-custom-food').addEventListener('click', () => {
  customFoodModal.style.display = 'none';
});

customFoodForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('cf-name').value;
  const weight = parseFloat(document.getElementById('cf-weight').value) || 100;
  const c = parseFloat(document.getElementById('cf-c').value) || 0;
  const p = parseFloat(document.getElementById('cf-p').value) || 0;
  const f = parseFloat(document.getElementById('cf-f').value) || 0;

  const targetUser = currentViewUser || currentUser;
  const ud = allUsers[targetUser];
  if (!ud) return;

  if (!ud.customFoods) ud.customFoods = [];

  ud.customFoods.push({ name, weight, c, p, f });

  // Save to Firebase via saveToLocally
  saveToLocally('customFoods', ud.customFoods);

  alert(`Alimento "${name}" salvo com sucesso!`);

  // Populate the main search so user can use it immediately
  document.getElementById('food-name').value = name;
  customFoodModal.style.display = 'none';
  customFoodForm.reset();

  // Trigger input event to re-search
  const evt = new Event('input', { bubbles: true });
  document.getElementById('food-name').dispatchEvent(evt);
});

btnProfile.addEventListener('click', () => {
  profileModal.classList.add('active');
  const targetUser = currentViewUser || currentUser;
  const userData = allUsers[targetUser] || {};
  const p = userData.profile || {};

  document.getElementById('prof-name').value = p.name || '';
  document.getElementById('prof-birth').value = p.birthDate || '';
  document.getElementById('prof-age').value = p.age || '';
  document.getElementById('prof-gender').value = p.gender || 'male';
  document.getElementById('prof-weight').value = p.weight || '';
  document.getElementById('prof-height').value = p.height || '';
  document.getElementById('prof-theme').value = p.theme || localStorage.getItem('nutripro_theme') || 'dark';

  if (p.avatar) {
    profileModalPreview.src = p.avatar;
    currentAvatarBase64 = p.avatar;
  }
});

btnCloseProfile.addEventListener('click', () => {
  profileModal.classList.remove('active');
});

document.querySelectorAll('.avatar-preset').forEach(img => {
  img.addEventListener('click', (e) => {
    document.querySelectorAll('.avatar-preset').forEach(el => el.classList.remove('selected'));
    e.target.classList.add('selected');
    currentAvatarBase64 = e.target.getAttribute('data-src');
    profileModalPreview.src = currentAvatarBase64;
  });
});

btnUploadAvatar.addEventListener('click', () => {
  customAvatarUpload.click();
});

customAvatarUpload.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX_SIZE = 200;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_SIZE) {
          height *= MAX_SIZE / width;
          width = MAX_SIZE;
        }
      } else {
        if (height > MAX_SIZE) {
          width *= MAX_SIZE / height;
          height = MAX_SIZE;
        }
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      currentAvatarBase64 = canvas.toDataURL('image/jpeg', 0.8);
      profileModalPreview.src = currentAvatarBase64;

      document.querySelectorAll('.avatar-preset').forEach(el => el.classList.remove('selected'));
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

document.getElementById('btn-delete-account').addEventListener('click', async () => {
  const confirmed = window.confirm("ATENÇÃO: Deseja mesmo excluir sua conta? Esta ação apagará TODOS os seus dados e não poderá ser desfeita.\\n\\nClique em OK (Sim) para excluir, ou Cancelar (Não).");
  if (confirmed) {
    try {
      const user = auth.currentUser;
      if (user) {
        await deleteDoc(doc(db, 'users', user.email));
        await deleteUser(user);
        alert("Sua conta foi excluída com sucesso.");
        window.location.reload();
      }
    } catch (error) {
      console.error("Erro ao excluir conta:", error);
      if (error.code === 'auth/requires-recent-login') {
        alert("Por questões de segurança, você precisa fazer logout e login novamente antes de excluir a conta.");
      } else {
        alert("Erro ao excluir conta. Verifique sua conexão e tente novamente.");
      }
    }
  }
});

profileForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('prof-name').value;
  const birthDate = document.getElementById('prof-birth').value;
  const age = document.getElementById('prof-age').value;
  const gender = document.getElementById('prof-gender').value;
  const weight = document.getElementById('prof-weight').value;
  const height = document.getElementById('prof-height').value;
  const theme = document.getElementById('prof-theme').value;

  const targetUser = currentViewUser || currentUser;
  const existing = allUsers[targetUser]?.profile || {};

  const p = {
    ...existing,
    name, birthDate, age, gender, weight, height, theme, avatar: currentAvatarBase64
  };

  saveToLocally('profile', p);

  // Sincroniza com a Tab 1
  if (name) document.getElementById('name').value = name;
  if (age) document.getElementById('age').value = age;
  if (weight) document.getElementById('weight').value = weight;
  if (height) document.getElementById('height').value = height;

  currentGender = gender;
  document.querySelectorAll('.gender-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.gender === gender);
  });

  if (currentAvatarBase64) {
    headerAvatarImg.src = currentAvatarBase64;
  }

  // Salva tema no localStorage para carregar antes do Firebase
  localStorage.setItem('nutripro_theme', theme);
  document.documentElement.setAttribute('data-theme', theme);

  profileModal.classList.remove('active');
});
// ==========================================
// THEME & PASSWORD TOGGLE LOGIC
// ==========================================

// Password visibility toggle
window.togglePasswordVisibility = function (inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '🙈'; // Hide icon
    btn.title = 'Ocultar senha';
  } else {
    input.type = 'password';
    btn.textContent = '👁️'; // Show icon
    btn.title = 'Mostrar senha';
  }
};

// Initial Theme Setup
const savedTheme = localStorage.getItem('nutripro_theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);

// Live preview theme change
const themeSelect = document.getElementById('prof-theme');
if (themeSelect) {
  themeSelect.addEventListener('change', (e) => {
    document.documentElement.setAttribute('data-theme', e.target.value);
  });
}

// ==========================================
// NUTRICIONISTA LOGIC
// ==========================================
const addStudentForm = document.getElementById('add-student-form');
const btnToggleAddPatient = document.getElementById('btn-toggle-add-patient');
const studentNameInput = document.getElementById('student-name-input');
const studentDobInput = document.getElementById('student-dob-input');
const studentPhoneInput = document.getElementById('student-phone-input');
const studentList = document.getElementById('student-list');

const addStudentModal = document.getElementById('add-student-modal');
const btnCloseAddStudent = document.getElementById('btn-close-add-student');

if (btnToggleAddPatient && addStudentModal) {
  btnToggleAddPatient.addEventListener('click', () => {
    addStudentModal.classList.add('active');
  });
}
if (btnCloseAddStudent) {
  btnCloseAddStudent.addEventListener('click', () => {
    addStudentModal.classList.remove('active');
  });
}

if (studentDobInput) {
  studentDobInput.addEventListener('input', function (e) {
    let v = e.target.value.replace(/\D/g, '');
    if (v.length > 8) v = v.slice(0, 8);
    if (v.length > 4) {
      v = v.slice(0, 2) + '/' + v.slice(2, 4) + '/' + v.slice(4);
    } else if (v.length > 2) {
      v = v.slice(0, 2) + '/' + v.slice(2);
    }
    e.target.value = v;
  });
}

if (addStudentForm) {
  addStudentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!studentNameInput) return;
    const studentName = studentNameInput.value.trim();
    const studentDob = studentDobInput ? studentDobInput.value : '';
    const studentPhone = studentPhoneInput ? studentPhoneInput.value.trim() : '';
    if (!studentName) return;

    // Create unique ID for local patient
    const studentId = 'aluno_' + Date.now() + '_' + currentUser.replace(/[^a-zA-Z0-9]/g, '');

    const ud = allUsers[currentUser] || {};
    let students = ud.students || [];

    students.push({ id: studentId, name: studentName, dob: studentDob, phone: studentPhone });
    saveToLocally('students', students);

    // Initialize student document in Firestore immediately
    const initialData = {
      profile: {
        name: studentName,
        role: 'patient',
        dob: studentDob,
        phone: studentPhone,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(studentName.charAt(0))}&background=random&color=fff`
      },
      nutritionistId: currentUser
    };
    try {
      await setDoc(doc(db, 'users', studentId), initialData);
    } catch (err) {
      console.error("Erro ao criar doc do paciente", err);
    }

    loadStudentsList(students);
    studentNameInput.value = '';
    if (studentDobInput) studentDobInput.value = '';
    if (studentPhoneInput) studentPhoneInput.value = '';

    // Hide modal after adding
    const addStudentModal = document.getElementById('add-student-modal');
    if (addStudentModal) addStudentModal.classList.remove('active');
  });
}

async function loadStudentsList(students) {
  if (!studentList) return;
  studentList.innerHTML = '';
  if (students.length === 0) {
    studentList.innerHTML = '<p style="color: var(--text-secondary); font-size: 0.9rem;">Nenhum paciente vinculado ainda.</p>';
    return;
  }

  // Ordenar alunos alfabeticamente
  const sortedStudents = [...students].sort((a, b) => {
    const nameA = typeof a === 'string' ? a : (a.name || '');
    const nameB = typeof b === 'string' ? b : (b.name || '');
    return nameA.localeCompare(nameB);
  });

  for (const s of sortedStudents) {
    const studentId = typeof s === 'string' ? s : s.id;
    const studentName = typeof s === 'string' ? s : s.name;
    const studentDob = typeof s === 'object' && s.dob ? (s.dob.includes('-') ? s.dob.split('-').reverse().join('/') : s.dob) : 'Não informada';
    const studentPhone = typeof s === 'object' && s.phone ? s.phone : 'Não informado';

    const div = document.createElement('div');
    div.style.padding = '1rem';
    div.style.background = 'rgba(255,255,255,0.05)';
    div.style.border = '1px solid var(--border-color)';
    div.style.borderRadius = '12px';
    div.style.display = 'flex';
    div.style.justifyContent = 'space-between';
    div.style.alignItems = 'center';
    div.style.cursor = 'pointer';
    div.style.transition = 'all 0.2s ease';

    div.innerHTML = `
      <div style="flex: 1;">
        <h4 style="color: var(--text-primary); margin-bottom: 0.2rem; display: flex; align-items: center; gap: 0.5rem;">
          ${studentName}
          <button title="Ver Informações do Paciente" onclick="event.stopPropagation(); alert('Nome: ${studentName}\\nNascimento: ${studentDob}\\nTelefone: ${studentPhone}')" style="background: none; border: none; cursor: pointer; color: var(--accent-color); font-size: 1.1rem; padding: 0;">🔍</button>
        </h4>
        <span style="font-size: 0.8rem; color: var(--text-secondary);">Clique para ver o perfil e evolução</span>
      </div>
      <button style="margin: 0; padding: 0.3rem 0.6rem; font-size: 0.75rem; background: transparent; border: 1px solid var(--warning-color); color: var(--warning-color); border-radius: 4px; cursor: pointer; height: fit-content;" onclick="event.stopPropagation(); removeStudent('${studentId}')">Remover</button>
    `;

    div.onmouseenter = () => { div.style.background = 'rgba(255,255,255,0.1)'; };
    div.onmouseleave = () => { div.style.background = 'rgba(255,255,255,0.05)'; };
    div.onclick = () => selectStudent(studentId, studentName);

    studentList.appendChild(div);
  }
}


// Lógica de pesquisa de pacientes
document.getElementById('search-patient-input')?.addEventListener('input', (e) => {
  const term = e.target.value.toLowerCase();
  const items = document.getElementById('student-list')?.children;
  if (!items) return;
  for (let item of items) {
    if (item.tagName === 'P') continue; // Pular a mensagem de "nenhum paciente"
    const nameElement = item.querySelector('h4');
    if (nameElement) {
      const name = nameElement.textContent.toLowerCase();
      item.style.display = name.includes(term) ? 'flex' : 'none';
    }
  }
});

window.removeStudent = function (studentId) {
  if (!confirm("Tem certeza que deseja remover este paciente do seu painel?")) return;
  const ud = allUsers[currentUser] || {};
  let students = ud.students || [];
  students = students.filter(s => {
    const sid = typeof s === 'string' ? s : s.id;
    return sid !== studentId;
  });
  saveToLocally('students', students);
  loadStudentsList(students);
  if (currentViewUser === studentId) {
    currentViewUser = null;
    document.getElementById('btn-tab-alunos').click();
    const p = (allUsers[currentUser] || {}).profile || {};
    userEmailDisplay.textContent = p.name || currentUser;
    updateRoleBadge();
  }
};

window.selectStudent = async function (studentId, fallbackName) {
  currentViewUser = studentId;
  history.pushState({ student: studentId }, '', '#paciente');
  try {
    const studentDoc = await getDoc(doc(db, 'users', studentId));

    let sData;
    if (studentDoc.exists()) {
      sData = studentDoc.data();
    } else {
      sData = { profile: { name: fallbackName, role: 'patient' }, nutritionistId: currentUser };
      await setDoc(doc(db, 'users', studentId), sData);
    }

    allUsers[studentId] = sData;

    // Show normal tabs
    document.querySelectorAll('.tab-btn:not(#btn-tab-admin)').forEach(btn => btn.style.display = 'inline-block');
    // Hide 'Meus Alunos' tab because the student doesn't have students
    document.getElementById('btn-tab-alunos').style.display = 'none';
    document.querySelector('.tab-btn[data-tab="calc-tab"]').click();

    userEmailDisplay.textContent = `Visualizando: ${sData.profile?.name || fallbackName}`;
    updateRoleBadge();

    if (!sData.dailyLogs) sData.dailyLogs = {};
    document.getElementById('diet-date-picker').value = currentDate;
    loadUserData(sData);

  } catch (e) {
    console.error("Erro ao carregar paciente", e);
  }
};

// Modificar o botão Sair para resetar a view
if (btnLogout && !btnLogout.hasAttribute('data-logout-bound')) {
  btnLogout.setAttribute('data-logout-bound', 'true');
  btnLogout.addEventListener('click', () => {
    currentViewUser = null;
    currentUserRole = 'patient';
  });
}

// Interceptar clicks nas tabs para não perder o currentViewUser visualmente
document.querySelectorAll('.tab-btn').forEach(btn => {
  if (btn.hasAttribute('data-tab-bound')) return;
  btn.setAttribute('data-tab-bound', 'true');
  btn.addEventListener('click', (e) => {
    if (e.target.dataset.tab === 'alunos-tab') {
      currentViewUser = null;
      const p = (allUsers[currentUser] || {}).profile || {};
      userEmailDisplay.textContent = p.name || currentUser;
      updateRoleBadge();
      // O Nutricionista pode acessar as abas normais a qualquer momento
      if (allUsers[currentUser]) {
        loadUserData(allUsers[currentUser]);
      }
    }
  });
});

// ==========================================
// BROWSER BACK BUTTON SUPPORT
// ==========================================
window.addEventListener('popstate', (e) => {
  // Se estávamos vendo um aluno e o estado mudou (ex: apertou o voltar do navegador)
  if (currentViewUser) {
    // Reset view to nutritionist
    currentViewUser = null;
    const p = (allUsers[currentUser] || {}).profile || {};
    userEmailDisplay.textContent = p.name || currentUser;
    updateRoleBadge();

    if (allUsers[currentUser]) {
      loadUserData(allUsers[currentUser]);
    }

    // Switch to Alunos tab
    const btnAlunos = document.getElementById('btn-tab-alunos');
    if (btnAlunos) {
      btnAlunos.style.display = 'inline-block';
      btnAlunos.click();
    }
  }
});

// Remove o #paciente da URL ao clicar na aba Meus Pacientes ou ao dar Log out
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    if (e.target.dataset.tab === 'alunos-tab' && location.hash === '#paciente') {
      history.replaceState(null, '', location.pathname);
    }
  });
});

// ==========================================
// MICRONUTRIENTS & FULL REPORT LOGIC
// ==========================================

function getMicroTargets() {
  const calories = globalTDEE || 2000;
  const gender = currentGender || 'male';
  const age = parseFloat(document.getElementById('age').value) || 25;
  const formula = document.getElementById('formula') ? document.getElementById('formula').value : 'harris';
  const isPregnant = formula.includes('gestante');

  // Iron (Ferro)
  let ironTarget = 8;
  if (isPregnant) ironTarget = 27;
  else if (age <= 0.5) ironTarget = 0.27;
  else if (age <= 1) ironTarget = 11;
  else if (age <= 3) ironTarget = 7;
  else if (age <= 8) ironTarget = 10;
  else if (age <= 13) ironTarget = 8;
  else if (age <= 18) ironTarget = gender === 'male' ? 11 : 15;
  else if (age <= 50) ironTarget = gender === 'male' ? 8 : 18;
  else ironTarget = 8;

  // Calcium (Cálcio)
  let calciumTarget = 1000;
  if (age <= 0.5) calciumTarget = 200;
  else if (age <= 1) calciumTarget = 260;
  else if (age <= 3) calciumTarget = 700;
  else if (age <= 8) calciumTarget = 1000;
  else if (age <= 18) calciumTarget = 1300;
  else if (age > 50 && gender === 'female') calciumTarget = 1200;
  else if (age > 70) calciumTarget = 1200;
  if (isPregnant) calciumTarget = age <= 18 ? 1300 : 1000;

  // Potassium (Potássio)
  let potTarget = gender === 'male' ? 3400 : 2600;
  if (age <= 3) potTarget = 2000;
  else if (age <= 8) potTarget = 2300;
  else if (age <= 13) potTarget = gender === 'male' ? 2500 : 2300;
  else if (age <= 18) potTarget = gender === 'male' ? 3000 : 2300;
  if (isPregnant) potTarget = 2900;

  // Vit A
  let vitATarget = gender === 'male' ? 900 : 700;
  if (age <= 3) vitATarget = 300;
  else if (age <= 8) vitATarget = 400;
  else if (age <= 13) vitATarget = 600;
  if (isPregnant) vitATarget = age <= 18 ? 750 : 770;

  // Vit C
  let vitCTarget = gender === 'male' ? 90 : 75;
  if (age <= 3) vitCTarget = 15;
  else if (age <= 8) vitCTarget = 25;
  else if (age <= 13) vitCTarget = 45;
  else if (age <= 18) vitCTarget = gender === 'male' ? 75 : 65;
  if (isPregnant) vitCTarget = age <= 18 ? 80 : 85;

  return {
    fiber: (calories / 1000) * 14,
    sugar: (calories * 0.1) / 4,
    satFat: (calories * 0.1) / 9,
    transFat: 0,
    cholesterol: 300,
    sodium: age <= 13 ? 1500 : 2000,
    potassium: potTarget,
    iron: ironTarget,
    calcium: calciumTarget,
    vitA: vitATarget,
    vitC: vitCTarget,
    vitD: 15, // 15mcg is standard for ages 1-70
    omega3: isPregnant ? 1.4 : (gender === 'male' ? 1.6 : 1.1)
  };
}

function calculateDailyMicros() {
  const totals = {
    fiber: 0, sugar: 0, satFat: 0, transFat: 0, monoFat: 0, polyFat: 0,
    cholesterol: 0, sodium: 0, potassium: 0, iron: 0, calcium: 0,
    vitA: 0, vitC: 0, vitD: 0, omega3: 0
  };

  mealsData.forEach(m => {
    m.foods.forEach(f => {
      totals.fiber += f.fiber || 0;
      totals.sugar += f.sugar || 0;
      totals.satFat += f.satFat || 0;
      totals.transFat += f.transFat || 0;
      totals.monoFat += f.monoFat || 0;
      totals.polyFat += f.polyFat || 0;
      totals.cholesterol += f.cholesterol || 0;
      totals.sodium += f.sodium || 0;
      totals.potassium += f.potassium || 0;
      totals.iron += f.iron || 0;
      totals.calcium += f.calcium || 0;
      totals.vitA += f.vitA || 0;
      totals.vitC += f.vitC || 0;
      totals.vitD += f.vitD || 0;
      totals.omega3 += f.omega3 || 0;
    });
  });
  return totals;
}

const btnFullReport = document.getElementById('btn-full-report');
const reportModal = document.getElementById('report-modal');
const btnCloseReport = document.getElementById('btn-close-report');
const reportContent = document.getElementById('report-content');

if (btnFullReport && reportModal) {
  btnFullReport.addEventListener('click', () => {
    if (allUsers[currentUser]?.plan === 'free') {
      alert("Esta funcionalidade é exclusiva para assinantes Premium ou Nutri Pro. Vá na aba Perfil para assinar!");
      return;
    }
    renderFullReport();
    reportModal.classList.add('active');
  });

  btnCloseReport.addEventListener('click', () => {
    reportModal.classList.remove('active');
  });
}

function renderFullReport() {
  if (!reportContent) return;
  const t = getMicroTargets();
  const c = calculateDailyMicros();

  const createItem = (label, cons, target, unit, inverse = false) => {
    const isOver = cons > target;
    // se inverse=true, ultrapassar a meta é ruim (ex: açucar, sodio)
    // se inverse=false, ultrapassar a meta é bom (ex: vitaminas)
    const color = inverse ? (isOver ? 'var(--warning-color)' : 'var(--success-color)') : (isOver ? 'var(--success-color)' : 'var(--text-secondary)');
    const pct = target > 0 ? Math.min(100, (cons / target) * 100) : 0;

    return `
      <div style="background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="font-weight: 600; color: var(--text-primary);">${label}</span>
          <span style="font-weight: 600; color: ${color};">${cons.toFixed(1)} / ${target.toFixed(1)}${unit}</span>
        </div>
        <div style="width: 100%; height: 6px; background: rgba(0,0,0,0.5); border-radius: 3px; overflow: hidden;">
          <div style="height: 100%; width: ${pct}%; background: ${color}; transition: width 0.3s;"></div>
        </div>
      </div>
    `;
  };

  const createItemNoLimit = (label, cons, unit) => {
    return `
      <div style="background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color); display: flex; justify-content: space-between;">
        <span style="font-weight: 600; color: var(--text-primary);">${label}</span>
        <span style="font-weight: 600; color: var(--text-secondary);">${cons.toFixed(1)}${unit}</span>
      </div>
    `;
  };

  reportContent.innerHTML = `
    <h4 style="margin-top: 0.5rem; color: var(--accent-color);">Carboidratos & Gorduras</h4>
    ${createItem('Fibras', c.fiber, t.fiber, 'g', false)}
    ${createItem('Açúcar', c.sugar, t.sugar, 'g', true)}
    ${createItem('Gord. Saturada', c.satFat, t.satFat, 'g', true)}
    ${createItem('Gord. Trans', c.transFat, t.transFat, 'g', true)}
    ${createItem('Colesterol', c.cholesterol, t.cholesterol, 'mg', true)}
    ${createItem('Ômega 3', c.omega3, t.omega3, 'g', false)}
    ${createItemNoLimit('Gord. Monoinsaturada', c.monoFat, 'g')}
    ${createItemNoLimit('Gord. Poli-insaturada', c.polyFat, 'g')}
    
    <h4 style="margin-top: 1.5rem; color: var(--accent-color);">Vitaminas e Minerais</h4>
    ${createItem('Sódio', c.sodium, t.sodium, 'mg', true)}
    ${createItem('Potássio', c.potassium, t.potassium, 'mg', false)}
    ${createItem('Cálcio', c.calcium, t.calcium, 'mg', false)}
    ${createItem('Ferro', c.iron, t.iron, 'mg', false)}
    ${createItem('Vitamina A', c.vitA, t.vitA, 'mcg', false)}
    ${createItem('Vitamina C', c.vitC, t.vitC, 'mg', false)}
    ${createItem('Vitamina D', c.vitD, t.vitD, 'mcg', false)}
  `;
}

function renderGoalsMicrosGrid() {
  const grid = document.getElementById('goals-micros-grid');
  if (!grid) return;
  const t = getMicroTargets();
  grid.innerHTML = `
    <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
      <span style="display: block; color: var(--text-secondary); font-size: 0.8rem;">Fibras</span>
      <strong style="color: var(--text-primary); font-size: 1.2rem;">${t.fiber.toFixed(1)}g</strong>
    </div>
    <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
      <span style="display: block; color: var(--text-secondary); font-size: 0.8rem;">Açúcar (Max)</span>
      <strong style="color: var(--warning-color); font-size: 1.2rem;">< ${t.sugar.toFixed(1)}g</strong>
    </div>
    <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
      <span style="display: block; color: var(--text-secondary); font-size: 0.8rem;">Colesterol (Max)</span>
      <strong style="color: var(--warning-color); font-size: 1.2rem;">< ${t.cholesterol.toFixed(0)}mg</strong>
    </div>
    <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
      <span style="display: block; color: var(--text-secondary); font-size: 0.8rem;">Sódio (Max)</span>
      <strong style="color: var(--warning-color); font-size: 1.2rem;">< ${t.sodium.toFixed(0)}mg</strong>
    </div>
    <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
      <span style="display: block; color: var(--text-secondary); font-size: 0.8rem;">Potássio</span>
      <strong style="color: var(--text-primary); font-size: 1.2rem;">${t.potassium.toFixed(0)}mg</strong>
    </div>
    <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
      <span style="display: block; color: var(--text-secondary); font-size: 0.8rem;">Ferro</span>
      <strong style="color: var(--text-primary); font-size: 1.2rem;">${t.iron.toFixed(1)}mg</strong>
    </div>
    <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
      <span style="display: block; color: var(--text-secondary); font-size: 0.8rem;">Cálcio</span>
      <strong style="color: var(--text-primary); font-size: 1.2rem;">${t.calcium.toFixed(0)}mg</strong>
    </div>
    <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
      <span style="display: block; color: var(--text-secondary); font-size: 0.8rem;">Ômega 3</span>
      <strong style="color: var(--text-primary); font-size: 1.2rem;">${t.omega3.toFixed(1)}g</strong>
    </div>
    <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
      <span style="display: block; color: var(--text-secondary); font-size: 0.8rem;">Vitamina A</span>
      <strong style="color: var(--text-primary); font-size: 1.2rem;">${t.vitA.toFixed(0)}mcg</strong>
    </div>
    <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
      <span style="display: block; color: var(--text-secondary); font-size: 0.8rem;">Vitamina C</span>
      <strong style="color: var(--text-primary); font-size: 1.2rem;">${t.vitC.toFixed(0)}mg</strong>
    </div>
    <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
      <span style="display: block; color: var(--text-secondary); font-size: 0.8rem;">Vitamina D</span>
      <strong style="color: var(--text-primary); font-size: 1.2rem;">${t.vitD.toFixed(1)}mcg</strong>
    </div>
  `;
}

// Logic for trimester text
document.getElementById('trimester')?.addEventListener('change', (e) => {
  const tri = e.target.value;
  const info = document.getElementById('tri-info');
  if (!info) return;
  if (tri === '1') info.textContent = '+ 0 kcal adicionais (Foco apenas em minerais/vitaminas)';
  else if (tri === '2') info.textContent = '+ 340 kcal/dia adicionadas ao Gasto Total (GE)';
  else if (tri === '3') info.textContent = '+ 452 kcal/dia adicionadas ao Gasto Total (GE)';
});

// Trigger trimester text on formula change
document.getElementById('formula')?.addEventListener('change', (e) => {
  const val = e.target.value;
  const triGroup = document.getElementById('trimester-group');
  if (val === 'min_saude_gestante_2005') {
    triGroup.style.display = 'block';
    setTimeout(() => {
      document.getElementById('trimester').dispatchEvent(new Event('change'));
    }, 50);
  } else {
    triGroup.style.display = 'none';
  }
});
