let positions = []; // 따릉이 대여소 좌표를 저장할 배열
let datasForInfoWindow = []; // 좌표 외의 다른 데이터들을 저장할 배열

window.onload = async () => {

  if (positions && datasForInfoWindow) {
    positions = [];
    datasForInfoWindow = [];
  }

  const container = document.getElementById("map");
  
  navigator.geolocation.getCurrentPosition(async (position) => {

    try {
      let user_x = position.coords.latitude;
      let user_y = position.coords.longitude;
  
      const options = {
        center: new kakao.maps.LatLng(user_x, user_y),
        level: 4,
      };
      const map = new kakao.maps.Map(container, options);
      
      const bikeInfoKey = "506c48624e6b6a6d3332716b6d704a";
    
      // API 데이터 파싱
      await bikeInfoApiParsing(bikeInfoKey);
      
      // 마커 생성
      makeMarker(map, positions);
      
    } catch (error) {
      console.error('위치 정보를 가져오는데 실패했습니다:', error);
    }
  });
  
};
  

async function bikeInfoApiParsing(bikeInfoKey) {
  try {
      // 요청할 api 데이터 범위
      let fetchStartNumber = 1;
      let fetchEndNumber = 1000;
      while (true) {
        let url = `http://openapi.seoul.go.kr:8088/${bikeInfoKey}/json/bikeList/${fetchStartNumber}/${fetchEndNumber}/`
        console.log(url)
        let res = await fetch(url);
        let resJson = await res.json();
        let thisDataCount = resJson.rentBikeStatus.list_total_count;
        let thisIsLastData = false

        if (thisDataCount%1000 == 0) { // ex.) 1~1000개의 데이터가 존재할 때
          for (let i=0; i<thisDataCount; i++) {
            positions.push({
              latlng: new kakao.maps.LatLng( // kakao marker 객체 생성
                resJson.rentBikeStatus.row[i].stationLatitude, // 위도
                resJson.rentBikeStatus.row[i].stationLongitude // 경도
              )
            });

            datasForInfoWindow.push({
              stationName: resJson.rentBikeStatus.row[i].stationName,
              parkingBikeTotCnt: resJson.rentBikeStatus.row[i].parkingBikeTotCnt,
            });
          }
          fetchStartNumber += 1000
          fetchEndNumber += 1000
        } else {
          fetchEndNumber -= 1000;
          fetchEndNumber += thisDataCount 
          // console.log(fetchEndNumber); // 이 api의 데이터 개수가 2741개인 것을 알 수 있음
          thisIsLastData = true // 1000개씩 데이터를 요청해 오다가 데이터가 N백개 남았을 때
        }

        if (thisIsLastData) {
          break
        }
      }

    } catch (err) {
      console.log('에러 발생', err);
    }
  }

function makeMarker(map, positions) {
  const redMarkerSrc = 'redmarker.png';
  const greenMarkerSrc = 'greenmarker.png';
  for (let i = 0; i < positions.length; i++) {
    const imageSize = new kakao.maps.Size(24, 35);
    const redMarkerImage = new kakao.maps.MarkerImage(redMarkerSrc, imageSize);
    const greenMarkerImage = new kakao.maps.MarkerImage(greenMarkerSrc, imageSize);

    let parkingCnt = parseInt(datasForInfoWindow[i].parkingBikeTotCnt)

    // 마커 생성
    let marker = new kakao.maps.Marker({
      map: map,
      position: positions[i].latlng,
      image: parkingCnt >= 5 ? greenMarkerImage : redMarkerImage
    });


    // 각각의 위경도에 인포윈도우 등록
    var iwContent = `<div style="padding:9px;"><p>${datasForInfoWindow[i].stationName.substr(
        datasForInfoWindow[i].stationName.lastIndexOf(".") + 1
      )}</p><p>이용 가능: ${datasForInfoWindow[i].parkingBikeTotCnt}</p></div>`, // 인포윈도우에 표출될 내용으로 HTML 문자열이나 document element가 가능
      iwRemoveable = true; // removeable 속성을 ture 로 설정하면 인포윈도우를 닫을 수 있는 x버튼이 표시됨됨

    let infowindow = new kakao.maps.InfoWindow({
      content: iwContent,
      removable: iwRemoveable,
    });

    kakao.maps.event.addListener(marker, "click", function () {
      infowindow.open(map, marker);
    });
  }
}
