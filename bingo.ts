// import seedrandom from 'seedrandom';

// // 'my-seed3' --> Error is thrown

// const rng = seedrandom('my-seed3');

import fs from 'node:fs';

/**
 * 
 * @param min Left side of the range
 * @param max Right side of the range
 * @returns A random integer number in [min, max], with min <= max
 */
function getRandomNumberInRange(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1) + min)
}

/**
 * 
 * @param setA First set
 * @param setB Second set
 * @returns setA - setB
 */
function substractSets<T>(setA: Set<T>, setB: Set<T>): Set<T> {
    return new Set([...setA].filter(value => !setB.has(value)))
}

// Collect all asset names
const assets = fs.readdirSync(
    './assets', { withFileTypes: true }
).filter(asset => 
    asset.isFile() && (asset.name.endsWith(".jpg") || asset.name.endsWith(".svg")))
.map(asset => asset.name)

class BingoCarton {

    #NUM_ROWS = 3
    #NUM_COLUMNS = 9
    #NUM_NUMBERS_PER_ROW = 5
    #ALL_COLS = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8])
    #NO_NUMBER_TERMINAL_SYMBOL = "░░"

    #columnsFilled: Set<number> = new Set<number>()
    
    numbers: Array<Array<number | null>> = []
    
    constructor() {
        this.#initBingoCarton()
    }

    #initBingoCarton() {

        // Initialize bingo carton
        for (let i = 0; i < this.#NUM_ROWS; i++) {
            this.numbers[i] = [];
            for (let j = 0; j < this.#NUM_COLUMNS; j++) {
                this.numbers[i][j] = null
            }
        }

        // Fill in numbers in the bingo carton
        this.#fillInBingoCarton()
    }

    #fillInBingoCarton() {
        for(let row = 0; row < this.#NUM_ROWS; row++) {
            this.#fillInRow(row)
        }
    }

    #fillInRow(row: number) {
        
        if (row != this.#NUM_ROWS - 1) {
            let cols = this.#getValidCols({row})
            let numbers = this.#getValidNumbers(row, cols)
            this.#assignNumbersToCols(numbers, cols, row)
            // Keep track of already filled cols
            for (let col of cols)
                this.#columnsFilled.add(col)

        } else { // We must use whatever cols don't have a number yet
            let emptyCols = substractSets(this.#ALL_COLS, this.#columnsFilled)
            let complementaryCols = this.#getValidCols({
                row: row, 
                numCols: this.#NUM_NUMBERS_PER_ROW - emptyCols.size, 
                exceptFor: emptyCols
            })
            let cols = [...emptyCols].concat(complementaryCols)
            let numbers = this.#getValidNumbers(row, cols)
            this.#assignNumbersToCols(numbers, cols, row)
        }
    }

    #getValidCols({
        row, 
        numCols = this.#NUM_NUMBERS_PER_ROW, 
        exceptFor = new Set()
    }: {
        row: number;
        numCols?: number;
        exceptFor?: Set<number>;
    }): Array<number>  {

        let cols: Set<number> = new Set()
        
        if (row != this.#NUM_ROWS - 1) {
            while (cols.size < numCols)
                cols.add(getRandomNumberInRange(0, this.#NUM_COLUMNS - 1))
        } else {
            while (cols.size < numCols) {
                let randCol = getRandomNumberInRange(0, this.#NUM_COLUMNS - 1)
                if (exceptFor.has(randCol)) continue
                cols.add(randCol)
            }
        }

        return [...cols]
    }

    #getValidNumbers(row: number, cols: Array<number>): Array<number> {
        
        let numbers: Array<number> = []

        for(let col of cols) {

            let colLowerBound = 10 * col + Number(col === 0)
            let colUpperBound = (10 * (col + 1) - Number(col !== this.#NUM_COLUMNS - 1))            
            let max = colUpperBound - (this.#NUM_ROWS - 1) + row // We must leave space for next rows

            if (row == 0) { // We don't have a lower bound
                numbers.push(getRandomNumberInRange(colLowerBound, max))
            } else {
                // Is there any other previous number in this column?
                let prevRowNumber = null
                for(let i = row; i >= 0; i--) {
                    if (this.numbers[i][col] !== null) {
                        prevRowNumber = this.numbers[i][col]
                        break
                    }
                }

                if (prevRowNumber === null) { // Then we're not lower bounded
                    numbers.push(getRandomNumberInRange(colLowerBound, max))
                } else if (prevRowNumber + 1 <= colUpperBound) { // We have some room for a new number
                    numbers.push(getRandomNumberInRange(prevRowNumber + 1, max))
                } else { // This should never happen, since we're leaving some room for the next rows
                    throw Error(`Not enough room for a new number in row=${row} and col=${col}. prevRowNumber=${prevRowNumber} and upperBound=${colUpperBound}`)
                }
            }
        }

        return numbers
    }

    #assignNumbersToCols(numbers: Array<number>, cols: Array<number>, row: number) {
        for (let i = 0; i < numbers.length; i++) {
            let col = cols[i]
            this.numbers[row][col] = numbers[i]
        }
    }

    print() {
        for (let i = 0; i < this.numbers.length; i++) {
            let rowString = ""
            for (let j = 0; j < this.numbers[0].length; j++) {
                rowString +=  (this.numbers[i][j] ? 
                    (j === 0 ? " " + this.numbers[i][j]: this.numbers[i][j])
                    : this.#NO_NUMBER_TERMINAL_SYMBOL) + " "
            }
            console.log(rowString)
        }
    }

    getKey(): string {
        return this.numbers.map((row) => {
            return row.join("")
        }).join("")
    }
}

function createNUniqueBingos(N: number): Set<BingoCarton> {
    let uniqueBingoCartons: Map<String, BingoCarton> = new Map()

    while(uniqueBingoCartons.size < N) {
        let bingoCarton = new BingoCarton()
        let bingoCartonKey = bingoCarton.getKey()
        if (!uniqueBingoCartons.has(bingoCartonKey))
            uniqueBingoCartons.set(bingoCartonKey, bingoCarton)
    }

    let bingoCartons: Set<BingoCarton> = new Set() 
    for (let bingoCarton of uniqueBingoCartons.values())
        bingoCartons.add(bingoCarton)

    return bingoCartons
}

function createBingoCartonsHtml(bingoCartons: Set<BingoCarton>): string {
    let bingoCartonsHTML = ""

    const buildBingoCartonHTML = (bingoCarton: BingoCarton) => {
        let bingoCartonHTML = ""
        let seenIndeces: Set<number> = new Set()
        
        for (let row of bingoCarton.numbers) {
            for (let number of row) {
                if (number !== null) {
                    bingoCartonHTML += `<div>${number}</div>`
                } else {
                    if (assets.length === 1) { // Only default asset is available
                        bingoCartonHTML += `<div class="null default" style="background-image: url('assets/default.svg')"></div>`
                    } else {
                        let randIndex = undefined
                        do {
                            randIndex = getRandomNumberInRange(0, assets.length - 1)
                        } while(seenIndeces.has(randIndex) || assets[randIndex] === "default.svg")
                        seenIndeces.add(randIndex)
                        bingoCartonHTML += `<div class="null" style="background-image: url('assets/${assets[randIndex]}')"></div>`
                    }
                }
            }
        }
        return `<div class="bingo-carton">${bingoCartonHTML}</div>`
    }

    for (let bingoCarton of bingoCartons)
        bingoCartonsHTML += buildBingoCartonHTML(bingoCarton)   

    return bingoCartonsHTML
}

function completeHtml(htmlBody: string) {
    return `
    <!DOCTYPE html>
        <head>
            <meta charset="utf-8" />
            <link rel="preconnect" href="https://fonts.googleapis.com">
            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
            <link href="https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet">
            <link href="bingoCartonStyle.css" rel="stylesheet" />
            <title>Bingo Carton</title>
        </head>
        <body>
            ${htmlBody}
        </body>
    </html>
    `
}

function main({numUniqueBingos = 10}: {numUniqueBingos?: number}) {
    let uniqueBingoCartons = createNUniqueBingos(numUniqueBingos)
    let bingoCartonsHTMLs = createBingoCartonsHtml(uniqueBingoCartons)
    let completedHTML = completeHtml(bingoCartonsHTMLs)

    fs.writeFile('bingos.html', completedHTML, (err: any) => {
        if (err) {
            console.error(err);
        } else {
            // file written successfully
        }
    });
}

main({numUniqueBingos: 10})