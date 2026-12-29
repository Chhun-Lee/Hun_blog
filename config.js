// 기본 설정 파일
// 여기서 사용자 입장에서 꼭 입력해야 하는 정보를 의사결정해서 개발에 반영할 필요가 있습니다.
const siteConfig = {
  username: "Chhun-Lee", // GitHub 사용자 이름
  repositoryName: "Hun_blog", // GitHub 저장소 이름
  mainColor: "#86b5ff", // 사이트의 주 색상
  textColor: "#e7e9ed", // 기본 텍스트 색상
  blogTitle: "Hun_dev_blog", // 블로그 제목
};

// 여러명의 저자가 글을 쓸 경우 프로필 설정, default는 0번째 사용자
// 저자는 파일에서 숫자로 사용해야 함
const users = [
  {
    id: 0, // default author
    username: "licat",
    company: "weniv",
    position: "CEO",
    img: "img/user/profile-licat.png",
  },
];

const localDataUsing = false; // true: 저장된 data/local_blogList.json 사용

