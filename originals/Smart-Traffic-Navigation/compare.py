import time, json
from engine import evaluate

def compare():
    coords = {str(i):[i%10,i//10] for i in range(100)}
    roads = [[a,b,1] for a,(x,y) in coords.items() for b,(u,v) in coords.items()
             if abs(x-u)+abs(y-v)==1]
    times = {}
    for algorithm in ["dijkstra","astar"]:
        start = time.perf_counter()
        for i in range(100):
            a,b = str(i),str(99-i)
            result = evaluate(dict(roads=roads, coordinates=coords, start=a, goal=b, algorithm=algorithm))
            expected = sum(abs(x-y) for x,y in zip(coords[a],coords[b]))
            assert result["seconds"]==expected
        times[algorithm]=(time.perf_counter()-start)*1000
    return dict(synthetic_grid_pairs=100,total_ms_including_setup=times)
if __name__=="__main__":
    print(json.dumps(compare()))
