async function getHouses() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/houses`, { cache: "no-store" });
  return res.json();
}

export default async function Home() {
  const houses = await getHouses();

  return (
    <main style={{ padding: "2rem" }}>
      <h1>Houses</h1>
      <ul>
        {houses.map((house: any) => (
          <li key={house.id}>
            {house.name} — {house._count.students} students, {house.points} points
          </li>
        ))}
      </ul>
    </main>
  );
}