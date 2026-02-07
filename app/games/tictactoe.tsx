import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { useGame } from '../../src/hooks/useGame';
import { updateGameState } from '../../src/services/database';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function TicTacToeScreen() {
  const router = useRouter();
  const { user, userProfile } = useAuth();
  const gameId = [user.uid, userProfile.partnerId].sort().join('_');
  const { gameState, loading } = useGame(gameId);

  const isPlayer1 = user.uid === [user.uid, userProfile.partnerId].sort()[0];
  const mySymbol = isPlayer1 ? 'X' : 'O';
  const partnerSymbol = isPlayer1 ? 'O' : 'X';

  const initializeGame = async () => {
    await updateGameState(gameId, {
      board: Array(9).fill(''),
      turn: 'X', // X always starts
      winner: null,
      players: {
        X: isPlayer1 ? user.uid : userProfile.partnerId,
        O: isPlayer1 ? userProfile.partnerId : user.uid
      }
    });
  };

  useEffect(() => {
    if (!loading && !gameState) {
      initializeGame();
    }
  }, [loading, gameState]);

  const checkWinner = (board) => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }
    return null;
  };

  const handlePress = async (index) => {
    if (!gameState || gameState.winner || gameState.board[index]) return;

    if (gameState.turn !== mySymbol) {
      Alert.alert("Wait for your turn!", "It's your partner's turn.");
      return;
    }

    const newBoard = [...gameState.board];
    newBoard[index] = mySymbol;

    const winner = checkWinner(newBoard);
    const isDraw = !newBoard.includes('') && !winner;

    await updateGameState(gameId, {
      board: newBoard,
      turn: winner || isDraw ? null : partnerSymbol,
      winner: winner ? winner : (isDraw ? 'draw' : null)
    });
  };

  const handleRestart = () => {
    initializeGame();
  };

  if (loading || !gameState) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF69B4" />
        <Text style={styles.loadingText}>Loading Game...</Text>
      </View>
    );
  }

  const isMyTurn = gameState.turn === mySymbol;
  const statusText = gameState.winner
    ? (gameState.winner === 'draw' ? "It's a Draw!" : (gameState.winner === mySymbol ? "You Won! 🎉" : "Partner Won! 😢"))
    : (isMyTurn ? "Your Turn" : "Partner's Turn");

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={28} color="#FF69B4" />
        </TouchableOpacity>
        <Text style={styles.title}>Tic-Tac-Toe</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>{statusText}</Text>
        {!gameState.winner && (
          <Text style={styles.subStatus}>{isMyTurn ? `You are ${mySymbol}` : `Partner is ${partnerSymbol}`}</Text>
        )}
      </View>

      <View style={styles.board}>
        {gameState.board.map((cell, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.cell, { borderRightWidth: (index % 3 === 2) ? 0 : 2, borderBottomWidth: (index > 5) ? 0 : 2 }]}
            onPress={() => handlePress(index)}
            disabled={!!cell || !!gameState.winner || !isMyTurn}
          >
            <Text style={[styles.cellText, cell === 'X' ? styles.xText : styles.oText]}>{cell}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {gameState.winner && (
        <TouchableOpacity style={styles.restartButton} onPress={handleRestart}>
          <Text style={styles.restartText}>Play Again</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF0F5',
    alignItems: 'center',
    paddingTop: 50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF0F5',
  },
  loadingText: {
    marginTop: 10,
    color: '#FF69B4',
  },
  header: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF1493',
  },
  statusContainer: {
    marginBottom: 30,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subStatus: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  board: {
    width: 300,
    height: 300,
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  cell: {
    width: '33.33%',
    height: '33.33%',
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: '#FFB6C1',
  },
  cellText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  xText: {
    color: '#FF69B4',
  },
  oText: {
    color: '#00BFFF',
  },
  restartButton: {
    marginTop: 40,
    backgroundColor: '#FF1493',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 30,
    shadowColor: '#FF1493',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  restartText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
