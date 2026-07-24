// src/components/Board.tsx
import { useMemo, useState, type CSSProperties } from 'react'
import { Chessboard } from 'react-chessboard'
import type { PieceDropHandlerArgs, PieceHandlerArgs, SquareHandlerArgs } from 'react-chessboard'
import type { Square } from 'chess.js'
import { useGame } from '../game/useGame'

const LAST_MOVE_STYLE: CSSProperties = { backgroundColor: 'rgba(255, 215, 0, 0.4)' }
const SELECTED_STYLE: CSSProperties = { backgroundColor: 'rgba(0, 0, 0, 0.15)' }
const LEGAL_TARGET_STYLE: CSSProperties = { boxShadow: 'inset 0 0 0 4px rgba(0, 0, 0, 0.25)' }
const CHECK_STYLE: CSSProperties = { backgroundColor: 'rgba(220, 38, 38, 0.55)' }
const HINT_STYLE: CSSProperties = { boxShadow: 'inset 0 0 0 4px rgba(37, 99, 235, 0.85)' }

function findKingSquare(chess: ReturnType<typeof useGame>['state']['chess'], color: 'w' | 'b'): string | null {
  for (const row of chess.board()) {
    for (const square of row) {
      if (square && square.type === 'k' && square.color === color) {
        return square.square
      }
    }
  }
  return null
}

interface BoardProps {
  hintSquares: { from: string; to: string } | null
}

export function Board({ hintSquares }: BoardProps) {
  const { state, dispatch } = useGame()
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null)

  const isPlayersTurn = state.turn === state.playerColor && state.status === 'in_progress'

  const legalTargets = useMemo(() => {
    if (!selectedSquare) return []
    return state.chess.moves({ square: selectedSquare as Square, verbose: true }).map((move): string => move.to)
    // state.fen is included so this recomputes after every move even though `state.chess` keeps the same reference.
  }, [selectedSquare, state.chess, state.fen])

  function attemptMove(from: string, to: string) {
    dispatch({ type: 'APPLY_MOVE', from, to, promotion: 'q' })
    setSelectedSquare(null)
  }

  function handlePieceClick({ square, piece }: PieceHandlerArgs) {
    if (!isPlayersTurn || !square) return
    if (selectedSquare && legalTargets.includes(square)) {
      attemptMove(selectedSquare, square)
      return
    }
    const isOwnPiece = piece.pieceType[0] === state.playerColor
    setSelectedSquare(isOwnPiece ? square : null)
  }

  function handleSquareClick({ square, piece }: SquareHandlerArgs) {
    if (!isPlayersTurn || piece) return
    if (selectedSquare && legalTargets.includes(square)) {
      attemptMove(selectedSquare, square)
      return
    }
    setSelectedSquare(null)
  }

  function handlePieceDrop({ sourceSquare, targetSquare }: PieceDropHandlerArgs): boolean {
    if (!isPlayersTurn || !targetSquare) return false
    const legalFromSource = state.chess.moves({ square: sourceSquare as Square, verbose: true }).map((move): string => move.to)
    if (!legalFromSource.includes(targetSquare)) return false
    attemptMove(sourceSquare, targetSquare)
    return true
  }

  const lastMove = state.history[state.history.length - 1]

  const squareStyles = useMemo(() => {
    const styles: Record<string, CSSProperties> = {}
    if (lastMove) {
      styles[lastMove.from] = { ...styles[lastMove.from], ...LAST_MOVE_STYLE }
      styles[lastMove.to] = { ...styles[lastMove.to], ...LAST_MOVE_STYLE }
    }
    if (selectedSquare) {
      styles[selectedSquare] = { ...styles[selectedSquare], ...SELECTED_STYLE }
      for (const target of legalTargets) {
        styles[target] = { ...styles[target], ...LEGAL_TARGET_STYLE }
      }
    }
    if (state.isCheck) {
      const kingSquare = findKingSquare(state.chess, state.turn)
      if (kingSquare) styles[kingSquare] = { ...styles[kingSquare], ...CHECK_STYLE }
    }
    if (hintSquares) {
      styles[hintSquares.from] = { ...styles[hintSquares.from], ...HINT_STYLE }
      styles[hintSquares.to] = { ...styles[hintSquares.to], ...HINT_STYLE }
    }
    return styles
  }, [lastMove, selectedSquare, legalTargets, state.isCheck, state.chess, state.turn, hintSquares])

  return (
    <div className="aspect-square w-full max-w-[560px]">
      <Chessboard
        options={{
          position: state.fen,
          boardOrientation: state.playerColor === 'w' ? 'white' : 'black',
          onPieceDrop: handlePieceDrop,
          onPieceClick: handlePieceClick,
          onSquareClick: handleSquareClick,
          canDragPiece: ({ piece }) => isPlayersTurn && piece.pieceType[0] === state.playerColor,
          allowDragging: isPlayersTurn,
          animationDurationInMs: 200,
          squareStyles,
        }}
      />
    </div>
  )
}
