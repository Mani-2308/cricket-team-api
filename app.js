const express = require('express')
const path = require('path')

const {open} = require('sqlite')
const sqlite3 = require('sqlite3')

const app = express()

app.use(express.json())

const dbPath = path.join(__dirname, 'cricketTeam.db')

let db = null

const intializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server Running at http://localhost:3000')
    })
  } catch (e) {
    console.log(`DB Error ${e.message}`)
    process.exit(1)
  }
}

intializeDBAndServer()

// List of Player in the Team

app.get('/players/', async (request, response) => {
  const getAllPlayersQuery = `SELECT * FROM cricket_team`

  const playersList = await db.all(getAllPlayersQuery)
  const result = playersList.map(eachPlayer => ({
    playerId: eachPlayer.player_id,
    playerName: eachPlayer.player_name,
    jerseyNumber: eachPlayer.jersey_number,
    role: eachPlayer.role,
  }))
  response.send(result)
})

// Creating a new player in database

app.post('/players/', async (request, response) => {
  const playerDetails = request.body

  const {playerName, jerseyNumber, role} = playerDetails

  const addPlayerQuery = `
    INSERT INTO 
      cricket_team(player_name, jersey_number, role)
    VALUES 
    (
      '${playerName}',
       ${jerseyNumber},
      '${role}'
    );`
  await db.run(addPlayerQuery)
  response.send('Player Added to Team')
})

// Returns a Player Based On Player ID

app.get('/players/:playerId', async (request, response) => {
  const {playerId} = request.params
  const getPlayerDetailsQuery = `
    SELECT 
      *
    FROM 
      cricket_team
    WHERE 
      player_id = ${playerId}`

  const playerDetails = await db.get(getPlayerDetailsQuery)
  const result = {
    playerId: playerDetails.player_id,
    playerName: playerDetails.player_name,
    jerseyNumber: playerDetails.jersey_number,
    role: playerDetails.role,
  }
  response.send(result)
})

// Adds New Player to the Database

app.put('/players/:playerId', async (request, response) => {
  const playerDetails = request.body
  const {playerId} = request.params

  const {playerName, jerseyNumber, role} = playerDetails

  const updatePlayerQuery = `
    UPDATE
      cricket_team
    SET 
      player_name = '${playerName}',
      jersey_number = ${jerseyNumber},
      role = '${role}'
    WHERE
      player_id = ${playerId}`

  await db.run(updatePlayerQuery)
  response.send('Player Details Updated')
})

// Deletes Player From Database

app.delete('/players/:playerId', async (request, response) => {
  const {playerId} = request.params

  const deleteBookQuery = `
    DELETE FROM
      cricket_team
    WHERE
      player_id = ${playerId}`

  await db.run(deleteBookQuery)
  response.send('Player Removed')
})

module.exports = app
