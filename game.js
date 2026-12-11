const td = document.querySelectorAll('td');
const play = document.getElementById('play');
const reset = document.getElementById('reset');
const gameBody = document.getElementById('game-body');
const joueur = document.getElementsByClassName('joueur')[0];
const player1 = 'Le Joueur ❌ gagne';
const player2 = 'Le Joueur ⭕ gagne';
const X = 'Au Joueur ❌ de jouer ✌️';
const Y = 'Au Joueur ⭕ de jouer ✌️';
let winner = 1;

//TD
const td1 = document.getElementById('1');
const td2 = document.getElementById('2');
const td3 = document.getElementById('3');
const td4 = document.getElementById('4');
const td5 = document.getElementById('5');
const td6 = document.getElementById('6');
const td7 = document.getElementById('7');
const td8 = document.getElementById('8');
const td9 = document.getElementById('9');

//START
td.forEach((listTd) => {
    listTd.addEventListener('click', xoxo);
});
let xo = 2;
function xoxo() {
    if (this.textContent === '') {
        if ((xo % 2) == 0) {
            this.textContent = 'O';
            this.style.color = 'orangered';
            xo++;
            joueur.textContent = X;
        }
        else {
            this.textContent = 'X';
            this.style.color = 'darkblue';
            xo++;
            joueur.textContent = Y;
        }
        winner++;

        //WIN

        if (winner > 4) {
            if (((td1.textContent === td2.textContent) && (td1.textContent === td3.textContent)) ||
                ((td4.textContent === td5.textContent) && (td4.textContent === td6.textContent)) ||
                ((td7.textContent === td8.textContent) && (td7.textContent === td9.textContent)) ||
                ((td1.textContent === td4.textContent) && (td1.textContent === td7.textContent)) ||
                ((td2.textContent === td5.textContent) && (td2.textContent === td8.textContent)) ||
                ((td3.textContent === td6.textContent) && (td3.textContent === td9.textContent)) ||
                ((td3.textContent === td5.textContent) && (td3.textContent === td7.textContent)) ||
                ((td1.textContent === td5.textContent) && (td1.textContent === td9.textContent))) {

                if (this.textContent = "X") {
                    console.log(td1.textContent)
                    joueur.textContent = player1;
                }
                else { 
                    console.log(td1.textContent)
                    joueur.textContent = player1; }


            }
        }
    }
}
//RESET
reset.addEventListener('click', resStart);
function resStart() {
    location.reload();
    winner = 1;
}