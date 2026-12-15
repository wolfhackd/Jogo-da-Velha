

type SquareProps = {
    value: 'X' | 'O' | null,
    onClick: () => void,
    isWinning?: boolean,
}

//Posso passar a função por fora do componente

export function Square({value, onClick, isWinning = false}: SquareProps) {
    return (
        <button
            className={`square${isWinning ? " square-winning" : ""}`}
            onClick={onClick}
            aria-label={value === "X" ? "X" : value === "O" ? "Circulo" : "Casa vazia"}
        >
            {value === "X" && <span className="mark mark-x">X</span>}
            {value === "O" && <span className="mark mark-o" aria-hidden="true" />}
        </button>
    )
}