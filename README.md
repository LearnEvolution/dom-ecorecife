<div align="center">

# ♻️ PEDRINHO 🌴

### Recicle e salve a cidade!

![HTML5](https://img.shields.io/badge/HTML5-Canvas-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-puro-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-servidor-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Fases](https://img.shields.io/badge/fases-9-ff6b6b?style=for-the-badge)

<img src="docs/titulo.jpg" alt="Tela inicial" width="800">

</div>

▶️ **Jogue agora:** https://pedrinho-recicla.onrender.com

## 🎮 Sobre o jogo

💚 Uma homenagem ao meu filho **Pedrinho**.

Ajude o **Pedrinho** a limpar o Recife: veja a missão, recolha só o lixo pedido e entregue na lixeira certa.
É a versão web de um jogo feito em Unity em 2015, para jogar no **computador** e no **celular**.

🔵 Papel · 🟢 Vidro · 🟡 Metal · 🔴 Plástico

## 🗺️ As 9 fases

| Fase | Cenário | Desafio |
|:---:|:---|:---|
| 1️⃣ | ☀️ Dia na cidade | Aprenda a separar o lixo |
| 2️⃣ | 🌇 Entardecer | Pule bueiros e ratos |
| 3️⃣ | 🌧️ Noite de chuva | Lanterna, raios, poças e estrelas |
| 4️⃣ | 🏖️ Maré em Boa Viagem | Fuja da onda e dos caranguejos |
| 5️⃣ | 🌿 Ventania no mangue | Apanhe o lixo no ar e pule a capivara |
| 6️⃣ | 🎭 Carnaval no Recife Antigo | Pule as motos no grau e cuidado com o lixo que elas jogam |
| 7️⃣ | 🛶 Barco no Capibaribe | Lixo boiando, troncos, urubus e plataformas |
| 8️⃣ | 🧺 Feira de São José | Quique nas lonas e fuja dos carrinhos |
| 9️⃣ | 👹 Monstro do Lixo | Chefão final: desmonte o monstro |

<div align="center">
<img src="docs/fase1.jpg" width="49%" alt="Fase 1">
<img src="docs/fase2.jpg" width="49%" alt="Fase 2">
<img src="docs/fase3.jpg" width="49%" alt="Fase 3">
<img src="docs/fase4.jpg" width="49%" alt="Fase 4">
<img src="docs/fase5.jpg" width="49%" alt="Fase 5">
<img src="docs/fase6.jpg" width="49%" alt="Fase 6">
<img src="docs/fase7.jpg" width="49%" alt="Fase 7">
<img src="docs/fase8.jpg" width="49%" alt="Fase 8">
<img src="docs/fase9.jpg" width="49%" alt="Fase 9">
</div>

## 🕹️ Controles

| Ação | 💻 PC | 📱 Celular |
|:---|:---:|:---:|
| Andar | `←` `→` ou `A` `D` | ◀ ▶ |
| Pular | `Espaço`, `↑` ou `W` | **PULA** |
| Começar / avançar | `Enter` | Toque no botão |

## 🚀 Como rodar

```bash
git clone https://github.com/LearnEvolution/pedrinho-recicla.git
cd pedrinho-recicla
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
 ├── carnaval.js  # fase 6
 ├── barco.js     # fase 7
 ├── feira.js     # fase 8
 ├── monstro.js   # fase 9
 └── assets/      # imagens e sons
server.js         # servidor local
```

<div align="center">

---

Feito com 💚 por **PSH.Evolution**

</div>
