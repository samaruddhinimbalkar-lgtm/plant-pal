cmake_minimum_required(VERSION 3.16)
project(PlantWateringBackend CXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include(FetchContent)
FetchContent_Declare(httplib URL https://raw.githubusercontent.com/yhirose/cpp-httplib/v0.18.3/httplib.h DOWNLOAD_NO_EXTRACT TRUE)
FetchContent_Declare(json URL https://github.com/nlohmann/json/releases/download/v3.11.3/json.hpp DOWNLOAD_NO_EXTRACT TRUE)
FetchContent_MakeAvailable(httplib json)

find_package(Threads REQUIRED)
add_executable(server main.cpp)
target_include_directories(server PRIVATE ${httplib_SOURCE_DIR} ${json_SOURCE_DIR})
target_link_libraries(server PRIVATE Threads::Threads)
