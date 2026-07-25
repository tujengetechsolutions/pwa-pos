import  express from "express";
import cors from "cors"
import dotenv from 'dotenv'
import helmet from 'helmet'
import cluster, { Worker} from "node:cluster";
const os = require('os')
// can use common or es both will be compiled to common wwhen build from ts to js
// import { prisma } from "./src/lib/prisma";


dotenv.config()


const PORT = process.env.PORT
const reserveCpus= Number(process.env.RESERVE) || 1

// running wokers using cluster
if(cluster.isPrimary){
    const numCpus= os.cpus().length

    const numCpusToUse= Math.max(1, numCpus-reserveCpus)

     console.log(`Total CPUs: ${numCpus} will run ${numCpusToUse} workers.`);

     for(let i=0; i< numCpusToUse; i++){
      cluster.fork()
     }

     cluster.on('exit', (worker:Worker)=>{
       console.log(`Worker ${worker.process.pid} down. Rollback..`);
       cluster.fork();
     })

}else{
const app = express()

app.use(cors())
app.use(helmet())
app.use(express.json())
app.use(express.urlencoded({ extended:true}))

app.get('/', (req, res)=>{
  res.status(200).json({'message':'backend api up and up!'})
})

app.listen(PORT, ()=>{
  console.log(`Worker ${process.pid} running on port ${PORT}`) 
})

}

