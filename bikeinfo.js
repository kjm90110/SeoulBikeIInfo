const positions = [];
const datasForInfoWindow = [];

window.onload = async () => {
  const container = document.getElementById("map");
  const options = {
    center: new kakao.maps.LatLng(37.5556488, 126.91062927),
    level: 7,
  };
  const map = new kakao.maps.Map(container, options);

  bikeInfoKey = "506c48624e6b6a6d3332716b6d704a";
  infoApiUrl = `http://openapi.seoul.go.kr:8088/${bikeInfoKey}/json/bikeList/1/1000/`;

  // 서울 공공자전거 데이터 api parsing 후
  // 전역에 선언한 positions 배열에 push
  await bikeInfoApiParsing(infoApiUrl);

  makeMarker(map, positions);
};

async function bikeInfoApiParsing(infoApiUrl) {
  const response = await fetch(infoApiUrl);
  const jsonData = await response.json();

  console.log(jsonData);

  for (let i = 0; i < 1000; i++) {
    positions.push({
      latlng: new kakao.maps.LatLng( // kakao marker 객체 생성
        jsonData.rentBikeStatus.row[i].stationLatitude, // 위도
        jsonData.rentBikeStatus.row[i].stationLongitude // 경도
      ),
    });

    datasForInfoWindow.push({
      stationName: jsonData.rentBikeStatus.row[i].stationName,
      parkingBikeTotCnt: jsonData.rentBikeStatus.row[i].parkingBikeTotCnt,
    });
  }

  console.log(datasForInfoWindow);
}

function makeMarker(map, positions) {
  // const imageSrc =
  //   "https://t1.daumcdn.net/localimg/localimages/07/mapapidoc/markerStar.png";

  const redMarkerSrc = 'redmarker.png'
  const greenMarkerSrc = 'greenmarker.png'
  for (let i = 0; i < positions.length; i++) {
    const imageSize = new kakao.maps.Size(24, 35);
    // const markerImage = new kakao.maps.MarkerImage(imageSrc, imageSize);
    const redMarkerImage = new kakao.maps.MarkerImage(redMarkerSrc, imageSize);
    const greenMarkerImage = new kakao.maps.MarkerImage(greenMarkerSrc, imageSize);

    let parkingCnt = parseInt(datasForInfoWindow[i].parkingBikeTotCnt)

    // 마커 생성
    let marker = new kakao.maps.Marker({
      map: map,
      position: positions[i].latlng,
      image: parkingCnt >= 5 ? greenMarkerImage : redMarkerImage
    });

    marker.setMap(map);

    // 각각의 위경도에 인포윈도우 등록
    var iwContent = `<div style="padding:9px;"><p>${datasForInfoWindow[
        i
      ].stationName.substr(
        datasForInfoWindow[i].stationName.lastIndexOf(".") + 1
      )}</p><p>이용 가능: ${datasForInfoWindow[i].parkingBikeTotCnt}</p></div>`, // 인포윈도우에 표출될 내용으로 HTML 문자열이나 document element가 가능합니다
      iwRemoveable = true; // removeable 속성을 ture 로 설정하면 인포윈도우를 닫을 수 있는 x버튼이 표시됩니다

    let infowindow = new kakao.maps.InfoWindow({
      content: iwContent,
      removable: iwRemoveable,
    });

    kakao.maps.event.addListener(marker, "click", function () {
      infowindow.open(map, marker);
    });
  }
}
