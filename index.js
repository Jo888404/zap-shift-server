const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
dotenv.config();
const app = express()
const port = process.env.PORT || 5000;

// middleware 
app.use(cors());
app.use(express.json());





const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.y0ke9eq.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {



    try {
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();

        const db = client.db("parcelDB");
        const parcelCollection = db.collection("parcels");

        app.get("/parcels", async (req, res) => {
            const parcels = await parcelCollection.find().toArray();
            res.send(parcels);
        });


        // Parcels API 
        // GET all parcels OR parcels by user (created_by), sorted by latest 
        app.get('/parcels', async (req, res) => {
            try {
                const userEmail = req.body.email;

                const query = userEmail ? { created_by: userEmail } : {};
                const option = {
                    sort: { createdAt: -1 },
                }

                const parcels = await parcelCollection.find(query, option).toArray();
                res.send(parcels);

            } catch (error) {
                console.error('Error fetching parcel', error);
                res.status(500).send({ message: 'Failed to get parcels' });
            }
        })



        // POST: create a new parcel
        app.post('/parcels', async (req, res) => {
            try {
                const newParcels = req.body;
                const result = await parcelCollection.insertOne(newParcels);
                res.status(201).send(result);



            } catch (error) {
                console.error('Error inserting parcel', error);
                res.status(500).send({ message: 'Failed to create parcels' });

            }

        })



        app.delete("/parcels/:id", async (req, res) => {
            try {
                const id = req.params.id;
                const query = { _id: new ObjectId(id) };

                const result = await parcelCollection.deleteOne(query);

                res.send(result);
            } catch (error) {
                res.status(500).send({ error: error.message });
            }
        });






        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);








app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.get('/about', (req, res) => {
    res.send('This is about')
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})
