<div align="center">

# ♻️ DOM · EcoRecife 🌴

### Recicle e salve a cidade!

![HTML5](https://img.shields.io/badge/HTML5-Canvas-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-puro-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-servidor-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Fases](https://img.shields.io/badge/fases-5-ff6b6b?style=for-the-badge)

<img src="docs/titulo.jpg" alt="Tela inicial" width="800">

</div>

## 🎮 Sobre o jogo

Ajude o **Dom** a limpar o Recife: veja a missão, recolha só o lixo pedido e entregue na lixeira certa.
É a versão web de um jogo feito em Unity em 2015, para jogar no **computador** e no **celular**.

🔵 Papel · 🟢 Vidro · 🟡 Metal · 🔴 Plástico

## 🗺️ As 5 fases

| Fase | Cenário | Desafio |
|:---:|:---|:---|
| 1️⃣ | ☀️ Dia na cidade | Aprenda a separar o lixo |
| 2️⃣ | 🌇 Entardecer | Pule bueiros e ratos |
| 3️⃣ | 🌧️ Noite de chuva | Lanterna, raios, poças e estrelas |
| 4️⃣ | 🏖️ Maré em Boa Viagem | Fuja da onda e dos caranguejos |
| 5️⃣ | 🌿 Ventania no mangue | Apanhe o lixo no ar, fuja dos galhos e pule a capivara |

<div align="center">
<img src="docs/fase1.jpg" width="49%" alt="Fase 1"> <img src="docs/fase2.jpg" width="49%" alt="Fase 2">
<img src="docs/fase3.jpg" width="49%" alt="Fase 3"> <img src="docs/fase4.jpg" width="49%" alt="Fase 4">
<img src="docs/fase5.jpg" width="49%" alt="Fase 5">
</div>

## 🕹️ Controles

| Ação | 💻 PC | 📱 Celular |
|:---|:---:|:---:|
| Andar | `←` `→` ou `A` `D` | ◀ ▶ |
| Pular | `Espaço`, `↑` ou `W` | **PULA** |
| Começar / avançar | `Enter` | Toque no botão |

## 🚀 Como rodar

```bash
git clone https://github.com/LearnEvolution/dom-ecorecife.git
cd dom-ecorecife
node server.js
```

Abra **http://localhost:3000** no navegador. Funciona também no **Termux**.

## 🧩 Destaques técnicos

- 🎨 Jogo desenhado em **Canvas 2D**, com luz, sombra e partículas
- 🔊 Música e efeitos com **Web Audio API**
- 📦 Servidor próprio em Node, **sem dependências para jogar**
- 🌦️ Mecânicas por fase: chuva, raios, maré e vento

## 📁 Estrutura

```
public/
 ├── index.html   # telas e controles
 ├── game.js      # motor e fases 1 a 3
 ├── praia.js     # fase 4
 ├── vento.js     # fase 5
 └── assets/      # imagens e sons
server.js         # servidor local
```

## 🛣️ Próximos passos

- [ ] Fase 6: Mutirão de coleta 🌆

<div align="center">

---

Feito com 💚 por **PSH.Evolution**

</div>
