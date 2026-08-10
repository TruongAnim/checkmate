// src/components/Board.tsx
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Chessboard } from 'react-chessboard'
import type { Arrow, PieceDropHandlerArgs, PieceHandlerArgs, SquareHandlerArgs } from 'react-chessboard'
import { Chess, type Square } from 'chess.js'
import { useGame } from '../game/useGame'
import { useSettings } from '../settings/useSettings'
import { getBoardTheme } from '../settings/boardThemes'
import { PromotionDialog, type PromotionPiece } from './PromotionDialog'

const SELECTED_STYLE: CSSProperties = { backgroundColor: 'rgba(20, 85, 30, 0.35)' }
const CHECK_STYLE: CSSProperties = {
  background: 'radial-gradient(circle, rgba(220, 38, 38, 0.95) 12%, rgba(220, 38, 38, 0.5) 48%, transparent 72%)',
}
const MOVE_DOT_STYLE: CSSProperties = {
  background: 'radial-gradient(circle, rgba(0, 0, 0, 0.26) 0 20%, transparent 21%)',
}
const CAPTURE_RING_STYLE: CSSProperties = {
  background: 'radial-gradient(circle, transparent 0 78%, rgba(0, 0, 0, 0.26) 79%)',
}
const HINT_ARROW_COLOR = 'rgba(37, 99, 235, 0.85)'

function findKingSquare(chess: Chess, color: 'w' | 'b'): string | null {
  for (const row of chess.board()) {
    for (const square of row) {
      if (square && square.type === 'k' && square.color === color) {
        return square.square
      }
    }
  }
  return null
}

export interface BoardProps {
  /** Position to render — the live game, or an earlier one while reviewing. */
  position: string
  lastMove: { from: string; to: string } | null
  orientation: 'white' | 'black'
  /** False while reviewing history, while the engine is to move, or once the game is over. */
  interactive: boolean
  hintMove: { from: string; to: string } | null
}

export function Board({ position, lastMove, orientation, interactive, hintMove }: BoardProps) {
  const { state, dispatch } = useGame()
  const { settings } = useSettings()
  const theme = getBoardTheme(settings.boardTheme)
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null)
  const [pendingPromotion, setPendingPromotion] = useState<{ from: string; to: string } | null>(null)

  // A selection only makes sense for one position: any move, undo, or switch into review mode
  // invalidates it — including a pending promotion, whose move would no longer be legal.
  useEffect(() => {
    setSelectedSquare(null)
    setPendingPromotion(null)
  }, [state.fen, interactive])

  const displayedChess = useMemo(() => new Chess(position), [position])

  const legalMoves = useMemo(() => {
    if (!selectedSquare || !interactive) return []
    return state.chess.moves({ square: selectedSquare as Square, verbose: true })
    // state.fen is included so this recomputes after every move even though `state.chess` keeps the same reference.
  }, [selectedSquare, interactive, state.chess, state.fen])

  const legalTargets = useMemo<string[]>(() => legalMoves.map((move): string => move.to), [legalMoves])

  function attemptMove(from: string, to: string) {
    // chess.js rejects a promotion without a piece, so the choice has to come first.
    const needsPromotion = state.chess
      .moves({ square: from as Square, verbose: true })
      .some((move) => move.to === to && move.promotion)
    if (needsPromotion) {
      setPendingPromotion({ from, to })
      setSelectedSquare(null)
      return
    }
    dispatch({ type: 'APPLY_MOVE', from, to })
    setSelectedSquare(null)
  }

  function completePromotion(piece: PromotionPiece) {
    if (!pendingPromotion) return
    dispatch({ type: 'APPLY_MOVE', from: pendingPromotion.from, to: pendingPromotion.to, promotion: piece })
    setPendingPromotion(null)
  }

  function handlePieceClick({ square, piece }: PieceHandlerArgs) {
    if (!interactive || !square) return
    if (selectedSquare && legalTargets.includes(square)) {
      attemptMove(selectedSquare, square)
      return
    }
    const isOwnPiece = piece.pieceType[0] === state.playerColor
    setSelectedSquare(isOwnPiece && square !== selectedSquare ? square : null)
  }

  function handleSquareClick({ square, piece }: SquareHandlerArgs) {
    if (!interactive || piece) return
    if (selectedSquare && legalTargets.includes(square)) {
      attemptMove(selectedSquare, square)
      return
    }
    setSelectedSquare(null)
  }

  function handlePieceDrop({ sourceSquare, targetSquare }: PieceDropHandlerArgs): boolean {
    if (!interactive || !targetSquare) return false
    const legalFromSource = state.chess.moves({ square: sourceSquare as Square, verbose: true })
    const match = legalFromSource.find((move) => move.to === targetSquare)
    if (!match) return false
    attemptMove(sourceSquare, targetSquare)
    // A promotion is not applied until the piece is chosen, so the dragged pawn snaps back first.
    return !match.promotion
  }

  const squareStyles = useMemo(() => {
    const styles: Record<string, CSSProperties> = {}
    const highlight: CSSProperties = { backgroundColor: theme.highlight }
    if (lastMove) {
      styles[lastMove.from] = { ...styles[lastMove.from], ...highlight }
      styles[lastMove.to] = { ...styles[lastMove.to], ...highlight }
    }
    if (selectedSquare) {
      styles[selectedSquare] = { ...styles[selectedSquare], ...SELECTED_STYLE }
    }
    if (settings.showLegalMoves) {
      for (const move of legalMoves) {
        const isCapture = Boolean(move.captured)
        styles[move.to] = { ...styles[move.to], ...(isCapture ? CAPTURE_RING_STYLE : MOVE_DOT_STYLE) }
      }
    }
    if (displayedChess.isCheck()) {
      const kingSquare = findKingSquare(displayedChess, displayedChess.turn())
      if (kingSquare) styles[kingSquare] = { ...styles[kingSquare], ...CHECK_STYLE }
    }
    return styles
  }, [lastMove, selectedSquare, legalMoves, settings.showLegalMoves, displayedChess, theme.highlight])

  const arrows = useMemo<Arrow[]>(
    () => (hintMove ? [{ startSquare: hintMove.from, endSquare: hintMove.to, color: HINT_ARROW_COLOR }] : []),
    [hintMove],
  )

  return (
    <div className="relative aspect-square w-full">
      <Chessboard
        options={{
          position,
          boardOrientation: orientation,
          onPieceDrop: handlePieceDrop,
          onPieceClick: handlePieceClick,
          onSquareClick: handleSquareClick,
          canDragPiece: ({ piece }) => interactive && piece.pieceType[0] === state.playerColor,
          allowDragging: interactive,
          animationDurationInMs: 200,
          darkSquareStyle: { backgroundColor: theme.dark },
          lightSquareStyle: { backgroundColor: theme.light },
          boardStyle: { borderRadius: '0.5rem', overflow: 'hidden' },
          squareStyles,
          arrows,
        }}
      />
      {pendingPromotion && (
        <PromotionDialog
          color={state.playerColor}
          onSelect={completePromotion}
          onCancel={() => setPendingPromotion(null)}
        />
      )}
    </div>
  )
}
